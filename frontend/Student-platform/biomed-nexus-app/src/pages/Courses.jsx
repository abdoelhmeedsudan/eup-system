import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { courseService, CourseStatus } from '../services/courseService';
import { courseCategoryService } from '../services/courseCategoryService';
import '../styles/Home.css';

const PAGE_SIZE = 9;

const CoursesPage = () => {
    const { t, language } = useLanguage();

    const [categories, setCategories] = useState([]);
    const [categoryId, setCategoryId] = useState(null);

    const [searchInput, setSearchInput] = useState('');
    const [searchTerm, setSearchTerm] = useState('');

    const [page, setPage] = useState(1);
    const [pageData, setPageData] = useState(null); // { items, totalPages, totalCount, ... }
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let active = true;
        courseCategoryService.getAll({ pageNumber: 1, pageSize: 50 })
            .then((res) => {
                if (active) setCategories(res?.data?.items ?? []);
            })
            .catch((err) => console.error('Failed to load categories:', err));
        return () => { active = false; };
    }, []);

    useEffect(() => {
        let active = true;

        const fetchCourses = async () => {
            setLoading(true);
            try {
                const res = await courseService.getAll({
                    pageNumber: page,
                    pageSize: PAGE_SIZE,
                    status: CourseStatus.Published,
                    categoryId: categoryId ?? undefined,
                    searchTerm: searchTerm || undefined,
                });
                if (active) setPageData(res?.data ?? null);
            } catch (err) {
                console.error('Failed to load courses:', err);
                if (active) setPageData(null);
            } finally {
                if (active) setLoading(false);
            }
        };

        fetchCourses();
        return () => { active = false; };
    }, [page, categoryId, searchTerm]);

    const levels = t('courses.levels');

    const handleSelectCategory = (id) => {
        setCategoryId((prev) => (prev === id ? null : id));
        setPage(1);
    };

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        setSearchTerm(searchInput.trim());
        setPage(1);
    };

    const items = pageData?.items ?? [];
    const totalPages = pageData?.totalPages ?? 1;
    const totalCount = pageData?.totalCount ?? 0;

    return (
        <div className="home-page">
            <div className="container" style={{ paddingTop: '3rem' }}>
                <Link to="/" style={{ color: 'var(--primary)', fontWeight: '500' }}>
                    {t('common.back_home')}
                </Link>

                <div className="section-header">
                    <h1 className="section-title">{t('coursesPage.title')}</h1>
                    <p className="section-desc">{t('coursesPage.desc')}</p>
                </div>

                <form onSubmit={handleSearchSubmit} className="search-container" style={{ marginBottom: '1.5rem' }}>
                    <div className="search-input-wrapper">
                        <input
                            type="text"
                            className="search-input"
                            placeholder={t('coursesPage.search_placeholder')}
                            value={searchInput}
                            onChange={(e) => setSearchInput(e.target.value)}
                        />
                        <button type="submit" className="btn btn-primary">{t('coursesPage.search_btn')}</button>
                    </div>

                    <div className="search-tags">
                        <button
                            type="button"
                            className={`tag-btn${categoryId === null ? ' active' : ''}`}
                            onClick={() => handleSelectCategory(null)}
                        >
                            {t('coursesPage.all_categories')}
                        </button>
                        {categories.map((cat) => (
                            <button
                                type="button"
                                key={cat.id}
                                className={`tag-btn${categoryId === cat.id ? ' active' : ''}`}
                                onClick={() => handleSelectCategory(cat.id)}
                            >
                                {language === 'ar' ? cat.nameAr : cat.nameEn}
                            </button>
                        ))}
                    </div>
                </form>

                {!loading && (
                    <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem' }}>
                        {totalCount} {t('coursesPage.results_count')}
                    </p>
                )}

                {loading ? (
                    <p style={{ textAlign: 'center' }}>{t('courses.loading')}</p>
                ) : items.length === 0 ? (
                    <p style={{ textAlign: 'center' }}>{t('coursesPage.no_results')}</p>
                ) : (
                    <>
                        <div className="courses-grid">
                            {items.map((c) => (
                                <div key={c.id} className="course-card">
                                    <div className="course-image">
                                        <span className="course-badge">{levels[(c.level ?? 1) - 1] ?? levels[0]}</span>
                                    </div>
                                    <div className="course-content">
                                        <h3 className="course-title">
                                            <Link to={`/courses/${c.id}`} style={{ color: 'inherit' }}>
                                                {language === 'ar' ? c.titleAr : c.titleEn}
                                            </Link>
                                        </h3>
                                        <div className="course-meta">
                                            <span>⭐ {(c.averageRating ?? 0).toFixed(1)}</span>
                                            <span>👥 {c.enrollmentsCount ?? 0}</span>
                                        </div>
                                        <div className="course-footer">
                                            <span className="course-price">{c.price} {c.currency}</span>
                                            <Link to={`/courses/${c.id}`} className="btn btn-primary" style={{ padding: '0.5rem 1rem' }}>
                                                {t('courses.btn_enroll')}
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '1rem', margin: '2rem 0' }}>
                            <button
                                type="button"
                                className="btn btn-outline"
                                disabled={page <= 1}
                                onClick={() => setPage((p) => Math.max(1, p - 1))}
                                style={{ opacity: page <= 1 ? 0.5 : 1, cursor: page <= 1 ? 'not-allowed' : 'pointer' }}
                            >
                                {t('coursesPage.prev')}
                            </button>
                            <span style={{ color: 'var(--text-secondary)' }}>
                                {t('coursesPage.page')} {page} {t('coursesPage.of')} {totalPages}
                            </span>
                            <button
                                type="button"
                                className="btn btn-outline"
                                disabled={page >= totalPages}
                                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                                style={{ opacity: page >= totalPages ? 0.5 : 1, cursor: page >= totalPages ? 'not-allowed' : 'pointer' }}
                            >
                                {t('coursesPage.next')}
                            </button>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

export default CoursesPage;
