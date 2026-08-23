import React from 'react';
import { useLanguage } from '../../context/LanguageContext';

const FeaturedCourses = () => {
    const { t } = useLanguage();

    // We assume the structure in translations matches what we iterate over.
    // However, the translation file has correct data now.
    const courses = [
        { ...t('courses.items.0'), price: "$49", students: "1,200", rating: "4.8" },
        { ...t('courses.items.1'), price: "$89", students: "850", rating: "4.9" },
        { ...t('courses.items.2'), price: "$120", students: "450", rating: "4.9" }
    ];

    return (
        <section className="container">
            <div className="section-header">
                <h2 className="section-title">{t('courses.title')}</h2>
                <p className="section-desc">{t('courses.desc')}</p>
            </div>
            <div className="courses-grid">
                {courses.map((course, index) => (
                    <div key={index} className="course-card">
                        <div className="course-image">
                            <span className="course-badge">{course.level}</span>
                        </div>
                        <div className="course-content">
                            <h3 className="course-title">{course.title}</h3>
                            <p className="course-instructor">{t('courses.student_label')} {course.instructor}</p>
                            <div className="course-meta">
                                <span>⭐ {course.rating}</span>
                                <span>👥 {course.students}</span>
                            </div>
                            <div className="course-footer">
                                <span className="course-price">{course.price}</span>
                                <button className="btn btn-primary" style={{ padding: '0.5rem 1rem' }}>
                                    {t('courses.btn_enroll')}
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </section>
    );
};

export default FeaturedCourses;
