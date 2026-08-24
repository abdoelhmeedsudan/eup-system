import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { courseService } from '../services/courseService';
import { courseSectionService } from '../services/courseSectionService';
import { courseLessonService, LessonContentType } from '../services/courseLessonService';
import '../styles/Home.css';

const CONTENT_ICON = {
    [LessonContentType.Video]: '🎥',
    [LessonContentType.Text]: '📄',
    [LessonContentType.File]: '📁',
    [LessonContentType.Link]: '🔗',
};

const CourseDetails = () => {
    const { id } = useParams();
    const { t, language } = useLanguage();

    const [course, setCourse] = useState(null);
    const [sections, setSections] = useState([]);
    const [loading, setLoading] = useState(true);
    const [notFound, setNotFound] = useState(false);
    const [openSectionIds, setOpenSectionIds] = useState(new Set());

    useEffect(() => {
        let active = true;

        const fetchDetails = async () => {
            setLoading(true);
            setNotFound(false);
            try {
                const courseRes = await courseService.getById(id);
                const courseData = courseRes?.data ?? null;
                if (!courseData) {
                    if (active) setNotFound(true);
                    return;
                }

                const sectionsRes = await courseSectionService.getAll({ courseId: id, pageSize: 50 });
                const sectionItems = sectionsRes?.data?.items ?? [];

                const sectionsWithLessons = await Promise.all(
                    sectionItems.map(async (section) => {
                        try {
                            const lessonsRes = await courseLessonService.getAll({ sectionId: section.id, pageSize: 50 });
                            return { ...section, lessons: lessonsRes?.data?.items ?? [] };
                        } catch (err) {
                            console.error('Failed to load lessons for section:', section.id, err);
                            return { ...section, lessons: [] };
                        }
                    })
                );

                if (active) {
                    setCourse(courseData);
                    setSections(sectionsWithLessons);
                    if (sectionsWithLessons.length > 0) {
                        setOpenSectionIds(new Set([sectionsWithLessons[0].id]));
                    }
                }
            } catch (err) {
                console.error('Failed to load course details:', err);
                if (active) setNotFound(true);
            } finally {
                if (active) setLoading(false);
            }
        };

        fetchDetails();
        return () => { active = false; };
    }, [id]);

    const toggleSection = (sectionId) => {
        setOpenSectionIds((prev) => {
            const next = new Set(prev);
            if (next.has(sectionId)) next.delete(sectionId);
            else next.add(sectionId);
            return next;
        });
    };

    if (loading) {
        return (
            <div className="container" style={{ paddingTop: '3rem', textAlign: 'center' }}>
                <p>{t('courseDetails.loading')}</p>
            </div>
        );
    }

    if (notFound || !course) {
        return (
            <div className="container" style={{ paddingTop: '3rem', textAlign: 'center' }}>
                <p>{t('courseDetails.not_found')}</p>
                <Link to="/courses" className="btn btn-outline" style={{ marginTop: '1rem', display: 'inline-block' }}>
                    {t('courseDetails.back_to_courses')}
                </Link>
            </div>
        );
    }

    const levels = t('courses.levels');
    const title = language === 'ar' ? course.titleAr : course.titleEn;
    const subtitle = language === 'ar' ? course.subtitleAr : course.subtitleEn;
    const description = language === 'ar' ? course.descriptionAr : course.descriptionEn;

    const contentTypeLabel = (type) => ({
        [LessonContentType.Video]: t('courseDetails.content_video'),
        [LessonContentType.Text]: t('courseDetails.content_text'),
        [LessonContentType.File]: t('courseDetails.content_file'),
        [LessonContentType.Link]: t('courseDetails.content_link'),
    }[type] ?? '');

    return (
        <div className="home-page">
            <div className="container" style={{ paddingTop: '3rem', maxWidth: '900px' }}>
                <Link to="/courses" style={{ color: 'var(--primary)', fontWeight: '500' }}>
                    {t('courseDetails.back_to_courses')}
                </Link>

                <div style={{ marginTop: '1.5rem', marginBottom: '2rem' }}>
                    <span className="course-badge">{levels[(course.level ?? 1) - 1] ?? levels[0]}</span>
                    <h1 className="section-title" style={{ textAlign: 'start', marginTop: '1rem' }}>{title}</h1>
                    {subtitle && (
                        <p className="section-desc" style={{ textAlign: 'start' }}>{subtitle}</p>
                    )}

                    <div className="course-meta" style={{ marginTop: '1rem' }}>
                        <span>⭐ {(course.averageRating ?? 0).toFixed(1)} ({course.ratingsCount ?? 0})</span>
                        <span>👥 {course.enrollmentsCount ?? 0}</span>
                        <span>⏱ {course.estimatedDurationMinutes ?? 0} {t('courseDetails.minutes_unit')}</span>
                        <span className="course-price">{course.price} {course.currency}</span>
                    </div>

                    {description && (
                        <p style={{ marginTop: '1.5rem', color: 'var(--text-secondary)', lineHeight: 1.7 }}>{description}</p>
                    )}
                </div>

                <h2 className="section-title" style={{ fontSize: '1.5rem', textAlign: 'start' }}>
                    {t('courseDetails.curriculum_title')}
                </h2>

                {sections.length === 0 ? (
                    <p style={{ color: 'var(--text-secondary)' }}>{t('courseDetails.no_sections')}</p>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '1rem' }}>
                        {sections.map((section) => {
                            const isOpen = openSectionIds.has(section.id);
                            const sectionTitle = language === 'ar' ? section.titleAr : section.titleEn;
                            const totalMinutes = section.lessons.reduce((sum, l) => sum + (l.durationMinutes ?? 0), 0);

                            return (
                                <div
                                    key={section.id}
                                    style={{
                                        border: '1px solid #e5e7eb',
                                        borderRadius: 'var(--radius-md)',
                                        background: 'var(--bg-card)',
                                        overflow: 'hidden',
                                    }}
                                >
                                    <button
                                        type="button"
                                        onClick={() => toggleSection(section.id)}
                                        style={{
                                            width: '100%',
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            alignItems: 'center',
                                            padding: '1rem 1.25rem',
                                            background: 'transparent',
                                            border: 'none',
                                            cursor: 'pointer',
                                            fontFamily: 'inherit',
                                            textAlign: 'start',
                                        }}
                                    >
                                        <span style={{ fontWeight: '600', color: 'var(--text-main)' }}>{sectionTitle}</span>
                                        <span style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', whiteSpace: 'nowrap' }}>
                                            {section.lessons.length} {t('courseDetails.lessons_unit')} · {totalMinutes} {t('courseDetails.minutes_unit')} {isOpen ? '▲' : '▼'}
                                        </span>
                                    </button>

                                    {isOpen && (
                                        <div style={{ borderTop: '1px solid #e5e7eb' }}>
                                            {section.lessons.length === 0 ? (
                                                <p style={{ padding: '1rem 1.25rem', color: 'var(--text-secondary)' }}>
                                                    {t('courseDetails.no_lessons')}
                                                </p>
                                            ) : (
                                                section.lessons.map((lesson) => {
                                                    const lessonTitle = language === 'ar' ? lesson.titleAr : lesson.titleEn;
                                                    return (
                                                        <div
                                                            key={lesson.id}
                                                            style={{
                                                                display: 'flex',
                                                                justifyContent: 'space-between',
                                                                alignItems: 'center',
                                                                padding: '0.75rem 1.25rem',
                                                                borderTop: '1px solid #f3f4f6',
                                                                gap: '0.75rem',
                                                            }}
                                                        >
                                                            <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-main)' }}>
                                                                <span title={contentTypeLabel(lesson.contentType)}>{CONTENT_ICON[lesson.contentType] ?? '📄'}</span>
                                                                {lessonTitle}
                                                                {lesson.isFreePreview && (
                                                                    <span style={{
                                                                        fontSize: '0.75rem',
                                                                        color: 'var(--primary)',
                                                                        border: '1px solid var(--primary)',
                                                                        borderRadius: '1rem',
                                                                        padding: '0.1rem 0.6rem',
                                                                    }}>
                                                                        {t('courseDetails.free_preview')}
                                                                    </span>
                                                                )}
                                                            </span>
                                                            <span style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', whiteSpace: 'nowrap' }}>
                                                                {lesson.durationMinutes} {t('courseDetails.minutes_unit')}
                                                            </span>
                                                        </div>
                                                    );
                                                })
                                            )}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};

export default CourseDetails;
