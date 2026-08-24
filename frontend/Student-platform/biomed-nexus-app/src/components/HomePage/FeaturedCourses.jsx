import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';
import { courseService, CourseStatus } from '../../services/courseService';

const PAGE_SIZE = 6;

const FeaturedCourses = ({ categoryId = null }) => {
    const { t, language } = useLanguage();
    const [courses, setCourses] = useState(null); // null = not loaded yet
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let active = true;

        const fetchCourses = async () => {
            setLoading(true);
            try {
                const res = await courseService.getAll({
                    pageNumber: 1,
                    pageSize: PAGE_SIZE,
                    status: CourseStatus.Published,
                    categoryId: categoryId ?? undefined,
                });

                const items = res?.data?.items ?? [];
                if (active) setCourses(items);
            } catch (err) {
                console.error('Failed to load courses from API:', err);
                if (active) setCourses([]);
            } finally {
                if (active) setLoading(false);
            }
        };

        fetchCourses();
        return () => { active = false; };
    }, [categoryId]);

    const levels = t('courses.levels');

    // Prefer live API data. Only fall back to the static translation
    // content when there's no active category filter (a filtered search
    // with zero results should show an empty state, not unrelated courses).
    const displayCourses = (courses && courses.length > 0)
        ? courses.map((c) => ({
            id: c.id,
            title: language === 'ar' ? c.titleAr : c.titleEn,
            instructor: null,
            level: levels[(c.level ?? 1) - 1] ?? levels[0],
            price: `${c.price} ${c.currency}`,
            students: c.enrollmentsCount ?? 0,
            rating: (c.averageRating ?? 0).toFixed(1),
        }))
        : (!categoryId && courses?.length === 0)
            ? [
                { ...t('courses.items.0'), price: "$49", students: "1,200", rating: "4.8" },
                { ...t('courses.items.1'), price: "$89", students: "850", rating: "4.9" },
                { ...t('courses.items.2'), price: "$120", students: "450", rating: "4.9" }
            ]
            : [];

    return (
        <section className="container">
            <div className="section-header">
                <h2 className="section-title">{t('courses.title')}</h2>
                <p className="section-desc">{t('courses.desc')}</p>
            </div>

            {loading ? (
                <p style={{ textAlign: 'center' }}>{t('courses.loading')}</p>
            ) : displayCourses.length === 0 ? (
                <p style={{ textAlign: 'center' }}>{t('courses.empty')}</p>
            ) : (
                <div className="courses-grid">
                    {displayCourses.map((course, index) => (
                        <div key={course.id ?? index} className="course-card">
                            <div className="course-image">
                                <span className="course-badge">{course.level}</span>
                            </div>
                            <div className="course-content">
                                <h3 className="course-title">
                                    {course.id ? (
                                        <Link to={`/courses/${course.id}`} style={{ color: 'inherit' }}>{course.title}</Link>
                                    ) : course.title}
                                </h3>
                                {course.instructor && (
                                    <p className="course-instructor">{t('courses.student_label')} {course.instructor}</p>
                                )}
                                <div className="course-meta">
                                    <span>⭐ {course.rating}</span>
                                    <span>👥 {course.students}</span>
                                </div>
                                <div className="course-footer">
                                    <span className="course-price">{course.price}</span>
                                    {course.id ? (
                                        <Link to={`/courses/${course.id}`} className="btn btn-primary" style={{ padding: '0.5rem 1rem' }}>
                                            {t('courses.btn_enroll')}
                                        </Link>
                                    ) : (
                                        <button type="button" className="btn btn-primary" style={{ padding: '0.5rem 1rem' }}>
                                            {t('courses.btn_enroll')}
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </section>
    );
};

export default FeaturedCourses;
