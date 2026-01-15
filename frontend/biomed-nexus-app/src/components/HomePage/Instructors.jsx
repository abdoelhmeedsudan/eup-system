import React from 'react';
import { useLanguage } from '../../context/LanguageContext';

const Instructors = () => {
    const { t } = useLanguage();

    // Ideally we translate roles.
    const roles = t('instructors.roles');

    const instructors = [
        { name: "Dr. Mohammed Ali", role: roles[0] },
        { name: "Eng. Laila Hassan", role: roles[1] },
        { name: "Eng. Omar Khaled", role: roles[2] }
    ];

    return (
        <section style={{ backgroundColor: 'var(--bg-section)' }}>
            <div className="container">
                <div className="section-header">
                    <h2 className="section-title">{t('instructors.title')}</h2>
                    <p className="section-desc">{t('instructors.desc')}</p>
                </div>
                <div className="instructors-grid">
                    {instructors.map((inst, index) => (
                        <div key={index} className="instructor-card">
                            <div className="instructor-image"></div>
                            <h3>{inst.name}</h3>
                            <p style={{ color: 'var(--primary)', marginTop: '0.25rem' }}>{inst.role}</p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default Instructors;
