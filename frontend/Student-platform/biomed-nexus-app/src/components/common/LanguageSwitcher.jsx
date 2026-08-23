import React from 'react';
import { useLanguage } from '../../context/LanguageContext';

const LanguageSwitcher = () => {
    const { language, toggleLanguage } = useLanguage();

    return (
        <button
            onClick={toggleLanguage}
            style={{
                position: 'fixed',
                bottom: '2rem',
                left: language === 'ar' ? '2rem' : 'auto',
                right: language === 'en' ? '2rem' : 'auto',
                zIndex: 1000,
                padding: '0.75rem 1.5rem',
                backgroundColor: 'var(--primary)',
                color: 'white',
                border: 'none',
                borderRadius: '50px',
                boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                cursor: 'pointer',
                fontFamily: 'inherit',
                fontWeight: 'bold',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                transition: 'transform 0.2s'
            }}
            onMouseOver={(e) => e.target.style.transform = 'scale(1.05)'}
            onMouseOut={(e) => e.target.style.transform = 'scale(1)'}
        >
            <span>🌐</span>
            <span>{language === 'ar' ? 'English' : 'العربية'}</span>
        </button>
    );
};

export default LanguageSwitcher;
