import React from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { Link } from 'react-router-dom';

const CTASection = () => {
    const { t } = useLanguage();

    return (
        <div className="container">
            <div className="cta-section">
                <h2 className="section-title">{t('cta.title')}</h2>
                <p className="section-desc" style={{ marginBottom: '2rem' }}>
                    {t('cta.desc')}
                </p>
                <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                    <Link to="/register" className="btn btn-primary">{t('cta.btn_signup')}</Link>
                    <Link to="/courses" className="btn btn-outline">{t('cta.btn_browse')}</Link>
                </div>
            </div>
        </div>
    );
};

export default CTASection;
