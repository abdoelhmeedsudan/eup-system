import React from 'react';
import { useLanguage } from '../../context/LanguageContext';

const Footer = () => {
    const { t } = useLanguage();
    const links = t('footer.links');
    const support = t('footer.support');

    return (
        <footer className="footer">
            <div className="container">
                <div className="footer-grid">
                    <div className="footer-col">
                        <h3>{t('footer.about_title')}</h3>
                        <p style={{ color: 'var(--text-light)', lineHeight: '1.6' }}>
                            {t('footer.about_desc')}
                        </p>
                    </div>
                    <div className="footer-col">
                        <h3>{t('footer.links_title')}</h3>
                        <ul className="footer-links">
                            {links.map((link, index) => (
                                <li key={index}><a href="#">{link}</a></li>
                            ))}
                        </ul>
                    </div>
                    <div className="footer-col">
                        <h3>{t('footer.support_title')}</h3>
                        <ul className="footer-links">
                            {support.map((link, index) => (
                                <li key={index}><a href="#">{link}</a></li>
                            ))}
                        </ul>
                    </div>
                </div>
                <div className="footer-bottom">
                    <p>{t('footer.rights')} {new Date().getFullYear()}</p>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
