import React, { useEffect, useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { courseCategoryService } from '../../services/courseCategoryService';

const SearchSection = ({ selectedCategoryId, onSelectCategory }) => {
    const { t, language } = useLanguage();
    const [categories, setCategories] = useState(null); // null = not loaded yet

    useEffect(() => {
        let active = true;

        const fetchCategories = async () => {
            try {
                const res = await courseCategoryService.getAll({ pageNumber: 1, pageSize: 50 });
                const items = res?.data?.items ?? [];
                if (active) setCategories(items);
            } catch (err) {
                console.error('Failed to load course categories from API:', err);
                if (active) setCategories([]);
            }
        };

        fetchCategories();
        return () => { active = false; };
    }, []);

    const hasApiCategories = categories && categories.length > 0;

    // Prefer live API categories (clickable, filter courses by real id);
    // fall back to the static translation list (display-only) when the
    // API is unreachable or has no categories yet.
    const tags = hasApiCategories
        ? categories.map((c) => ({ id: c.id, label: language === 'ar' ? c.nameAr : c.nameEn }))
        : t('search.categories').map((label, index) => ({ id: null, label: label, key: index }));

    const handleTagClick = (tag) => {
        if (!hasApiCategories) return; // static fallback tags aren't filterable
        onSelectCategory?.(tag.id === selectedCategoryId ? null : tag.id);
    };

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
                    {hasApiCategories && (
                        <button
                            type="button"
                            className={`tag-btn${selectedCategoryId === null ? ' active' : ''}`}
                            onClick={() => onSelectCategory?.(null)}
                        >
                            {t('search.all')}
                        </button>
                    )}
                    {tags.map((tag) => (
                        <button
                            type="button"
                            key={tag.id ?? tag.key}
                            className={`tag-btn${hasApiCategories && tag.id === selectedCategoryId ? ' active' : ''}`}
                            onClick={() => handleTagClick(tag)}
                            style={hasApiCategories ? undefined : { cursor: 'default' }}
                        >
                            {tag.label}
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default SearchSection;
