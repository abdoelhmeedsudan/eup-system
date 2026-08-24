import React from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';

const AccountButton = () => {
    const { language, t } = useLanguage();
    const { isAuthenticated } = useAuth();

    if (!isAuthenticated) return null;

    return (
        <Link
            to="/account"
            style={{
                position: 'fixed',
                bottom: '2rem',
                right: language === 'ar' ? '2rem' : 'auto',
                left: language === 'en' ? '2rem' : 'auto',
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
                transition: 'transform 0.2s',
                textDecoration: 'none'
            }}
            onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
            onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
        >
            <span>👤</span>
            <span>{t('account.button_label')}</span>
        </Link>
    );
};

export default AccountButton;
