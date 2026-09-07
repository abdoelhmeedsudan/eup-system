import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { courseService } from '../services/courseService';
import { courseSectionService } from '../services/courseSectionService';
import { courseLessonService, LessonContentType } from '../services/courseLessonService';
import HtmlPreviewFrame from '../components/common/HtmlPreviewFrame';
import '../styles/Home.css';
import '../styles/CourseDetails.css';

const CONTENT_ICON = {
    [LessonContentType.Video]: '🎥',
    [LessonContentType.Text]: '📄',
    [LessonContentType.File]: '📁',
    [LessonContentType.Link]: '🔗',
    [LessonContentType.Simulation]: '🧪',
};

const CourseDetails = () => {
    const { id } = useParams();
    const { t, language } = useLanguage();

    const [course, setCourse] = useState(null);
    const [sections, setSections] = useState([]);
    const [loading, setLoading] = useState(true);
    const [notFound, setNotFound] = useState(false);
    const [openSectionIds, setOpenSectionIds] = useState(new Set());
    const [openLessonIds, setOpenLessonIds] = useState(new Set());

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

    const toggleLesson = (lessonId) => {
        setOpenLessonIds((prev) => {
            const next = new Set(prev);
            if (next.has(lessonId)) next.delete(lessonId);
            else next.add(lessonId);
            return next;
        });
    };

    if (loading) {
        return (
            <div className="container state-card">
                <div className="state-icon">⏳</div>
                <p className="state-text">{t('courseDetails.loading')}</p>
            </div>
        );
    }

    if (notFound || !course) {
        return (
            <div className="container state-card">
                <div className="state-icon">🔍</div>
                <p className="state-text">{t('courseDetails.not_found')}</p>
                <Link to="/courses" className="btn btn-outline" style={{ marginTop: '1.5rem', display: 'inline-block' }}>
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
            <div className="container course-details-page" style={{ maxWidth: '900px' }}>
                <Link to="/courses" className="back-link">
                    {t('courseDetails.back_to_courses')}
                </Link>

                <div className="course-hero">
                    <span className="level-badge">{levels[(course.level ?? 1) - 1] ?? levels[0]}</span>
                    <h1 className="course-hero-title">{title}</h1>
                    {subtitle && (
                        <p className="course-hero-subtitle">{subtitle}</p>
                    )}

                    <div className="course-hero-meta">
                        <span className="meta-pill">⭐ {(course.averageRating ?? 0).toFixed(1)} ({course.ratingsCount ?? 0})</span>
                        <span className="meta-pill">👥 {course.enrollmentsCount ?? 0}</span>
                        <span className="meta-pill">⏱ {course.estimatedDurationMinutes ?? 0} {t('courseDetails.minutes_unit')}</span>
                        <span className="price-pill">{course.price} {course.currency}</span>
                    </div>

                    {description && (
                        <p className="course-hero-desc">{description}</p>
                    )}
                </div>

                <h2 className="curriculum-title">
                    📚 {t('courseDetails.curriculum_title')}
                </h2>

                {sections.length === 0 ? (
                    <p style={{ color: 'var(--text-secondary)' }}>{t('courseDetails.no_sections')}</p>
                ) : (
                    <div className="curriculum-list">
                        {sections.map((section) => {
                            const isOpen = openSectionIds.has(section.id);
                            const sectionTitle = language === 'ar' ? section.titleAr : section.titleEn;
                            const totalMinutes = section.lessons.reduce((sum, l) => sum + (l.durationMinutes ?? 0), 0);

                            return (
                                <div key={section.id} className="curriculum-section">
                                    <button
                                        type="button"
                                        onClick={() => toggleSection(section.id)}
                                        className="curriculum-section-header"
                                    >
                                        <span className="curriculum-section-title">{sectionTitle}</span>
                                        <span className="curriculum-section-info">
                                            {section.lessons.length} {t('courseDetails.lessons_unit')} · {totalMinutes} {t('courseDetails.minutes_unit')}
                                            <span className={`section-chevron${isOpen ? ' open' : ''}`}>▼</span>
                                        </span>
                                    </button>

                                    {isOpen && (
                                        <div className="curriculum-lessons">
                                            {section.lessons.length === 0 ? (
                                                <p className="no-content-msg">
                                                    {t('courseDetails.no_lessons')}
                                                </p>
                                            ) : (
                                                section.lessons.map((lesson) => {
                                                    const lessonTitle = language === 'ar' ? lesson.titleAr : lesson.titleEn;
                                                    const isSimulation = lesson.contentType === LessonContentType.Simulation;
                                                    const simulationHtml = language === 'ar'
                                                        ? (lesson.contentAr || lesson.contentEn)
                                                        : (lesson.contentEn || lesson.contentAr);
                                                    const isLessonOpen = openLessonIds.has(lesson.id);

                                                    const lessonRowContent = (
                                                        <>
                                                            <span className="lesson-main">
                                                                <span className="lesson-icon" title={contentTypeLabel(lesson.contentType)}>
                                                                    {CONTENT_ICON[lesson.contentType] ?? '📄'}
                                                                </span>
                                                                <span className="lesson-title">{lessonTitle}</span>
                                                                {lesson.isFreePreview && (
                                                                    <span className="free-preview-badge">
                                                                        {t('courseDetails.free_preview')}
                                                                    </span>
                                                                )}
                                                            </span>
                                                            <span className="lesson-main" style={{ flexShrink: 0, gap: '0.5rem' }}>
                                                                {isSimulation && (
                                                                    <span className="lesson-duration">
                                                                        {isLessonOpen ? t('courseDetails.close_simulation') : t('courseDetails.open_simulation')}
                                                                    </span>
                                                                )}
                                                                <span className="lesson-duration">
                                                                    {lesson.durationMinutes} {t('courseDetails.minutes_unit')}
                                                                </span>
                                                            </span>
                                                        </>
                                                    );

                                                    return (
                                                        <div key={lesson.id} className="curriculum-lesson">
                                                            {isSimulation ? (
                                                                <button
                                                                    type="button"
                                                                    className="lesson-row lesson-row-clickable"
                                                                    onClick={() => toggleLesson(lesson.id)}
                                                                    aria-expanded={isLessonOpen}
                                                                >
                                                                    {lessonRowContent}
                                                                </button>
                                                            ) : (
                                                                <div className="lesson-row">{lessonRowContent}</div>
                                                            )}

                                                            {isSimulation && isLessonOpen && (
                                                                <div className="lesson-simulation-panel">
                                                                    <HtmlPreviewFrame html={simulationHtml} title={lessonTitle} />
                                                                </div>
                                                            )}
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
