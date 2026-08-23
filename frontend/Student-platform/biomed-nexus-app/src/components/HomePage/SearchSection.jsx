import React from 'react';
import { useLanguage } from '../../context/LanguageContext';

const SearchSection = () => {
    const { t } = useLanguage();
    const categories = t('search.categories');

    return (
        <div className="search-section container">
            <div className="search-container">
                <div className="search-input-wrapper">
                    <input
                        type="text"
                        className="search-input"
                        placeholder={t('search.placeholder')}
                    />
                    <button className="btn btn-primary">{t('search.btn')}</button>
                </div>
                <div className="search-tags">
                    {categories.map((cat, index) => (
                        <span key={index} className="tag-btn">{cat}</span>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default SearchSection;
