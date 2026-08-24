import React from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { Link } from 'react-router-dom';

const HeroSection = () => {
    const { t } = useLanguage();

    return (
        <section className="hero-section">
            <div className="container">
                <h1 className="hero-title" style={{ whiteSpace: 'pre-line' }}>
                    {t('hero.title')}
                </h1>
                <p className="hero-desc">
                    {t('hero.desc')}
                </p>
                <div className="hero-actions">
                    <Link to="/courses" className="btn btn-primary">{t('hero.btn_courses')}</Link>
                    <Link to="/register" className="btn btn-outline">{t('hero.btn_start')}</Link>
                </div>
            </div>
        </section>
    );
};

export default HeroSection;
