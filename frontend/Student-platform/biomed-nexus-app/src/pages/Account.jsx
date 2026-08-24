import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { courseEnrollmentService } from '../services/courseEnrollmentService';
import { courseService } from '../services/courseService';
import '../styles/Home.css';

const Account = () => {
    const { t, language } = useLanguage();
    const { user, isAuthenticated, logout } = useAuth();

    const [enrollments, setEnrollments] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!isAuthenticated || !user?.id) {
            setLoading(false);
            return;
        }

        let active = true;

        const fetchEnrollments = async () => {
            setLoading(true);
            try {
                const res = await courseEnrollmentService.getAll({
                    studentId: user.id,
                    pageNumber: 1,
                    pageSize: 50,
                });
                const items = res?.data?.items ?? [];

                const withCourses = await Promise.all(
                    items.map(async (enrollment) => {
                        try {
                            const courseRes = await courseService.getById(enrollment.courseId);
                            return { ...enrollment, course: courseRes?.data ?? null };
                        } catch (err) {
                            console.error('Failed to load course for enrollment:', enrollment.id, err);
                            return { ...enrollment, course: null };
                        }
                    })
                );

                if (active) setEnrollments(withCourses);
            } catch (err) {
                console.error('Failed to load enrollments:', err);
                if (active) setEnrollments([]);
            } finally {
                if (active) setLoading(false);
            }
        };

        fetchEnrollments();
        return () => { active = false; };
    }, [isAuthenticated, user?.id]);

    if (!isAuthenticated) {
        return (
            <div className="container" style={{ paddingTop: '3rem', textAlign: 'center' }}>
                <p>{t('account.login_required')}</p>
                <Link to="/login" className="btn btn-primary" style={{ marginTop: '1rem', display: 'inline-block' }}>
                    {t('account.login_btn')}
                </Link>
                <div style={{ marginTop: '1rem' }}>
                    <Link to="/" style={{ color: 'var(--primary)', fontWeight: '500' }}>
                        {t('common.back_home')}
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="home-page">
            <div className="container" style={{ paddingTop: '3rem', maxWidth: '800px' }}>
                <Link to="/" style={{ color: 'var(--primary)', fontWeight: '500' }}>
                    {t('common.back_home')}
                </Link>

                <div style={{
                    background: 'var(--bg-card)',
                    borderRadius: 'var(--radius-lg)',
                    boxShadow: 'var(--shadow-lg)',
                    padding: '2rem',
                    marginTop: '1.5rem',
                    marginBottom: '2rem',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '1rem',
                }}>
                    <div>
                        <h1 className="section-title" style={{ textAlign: 'start', marginBottom: '0.5rem' }}>
                            {t('account.title')}
                        </h1>
                        <p style={{ color: 'var(--text-secondary)' }}>
                            {t('account.email_label')}: <strong style={{ color: 'var(--text-main)' }}>{user.email}</strong>
                        </p>
                    </div>
                    <button type="button" className="btn btn-outline" onClick={logout}>
                        {t('account.logout_btn')}
                    </button>
                </div>

                <h2 className="section-title" style={{ fontSize: '1.5rem', textAlign: 'start' }}>
                    {t('account.my_courses_title')}
                </h2>

                {loading ? (
                    <p style={{ textAlign: 'center' }}>{t('account.loading')}</p>
                ) : enrollments.length === 0 ? (
                    <div style={{ textAlign: 'center', marginTop: '1rem' }}>
                        <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem' }}>{t('account.no_courses')}</p>
                        <Link to="/courses" className="btn btn-primary">{t('account.browse_courses')}</Link>
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
                        {enrollments.map((enrollment) => {
                            const course = enrollment.course;
                            const title = course ? (language === 'ar' ? course.titleAr : course.titleEn) : enrollment.courseId;

                            return (
                                <div
                                    key={enrollment.id}
                                    style={{
                                        background: 'var(--bg-card)',
                                        borderRadius: 'var(--radius-md)',
                                        boxShadow: 'var(--shadow-sm, 0 1px 3px rgba(0,0,0,0.1))',
                                        padding: '1.25rem',
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center',
                                        flexWrap: 'wrap',
                                        gap: '1rem',
                                    }}
                                >
                                    <div>
                                        <h3 style={{ marginBottom: '0.25rem' }}>
                                            {course ? (
                                                <Link to={`/courses/${course.id}`} style={{ color: 'var(--text-main)' }}>{title}</Link>
                                            ) : title}
                                        </h3>
                                        <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                                            {t(`account.status_${enrollment.status}`)} · {t('account.progress_label')} {enrollment.progressPercent ?? 0}%
                                        </span>
                                    </div>
                                    {course && (
                                        <Link to={`/courses/${course.id}`} className="btn btn-outline" style={{ padding: '0.5rem 1rem' }}>
                                            {t('account.view_course_btn')}
                                        </Link>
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

export default Account;
