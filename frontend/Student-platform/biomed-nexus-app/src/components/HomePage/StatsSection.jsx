import React, { useState, useEffect } from 'react';
import useCounter from '../../hooks/useCounter';
import useIntersectionObserver from '../../hooks/useIntersectionObserver';
import { useLanguage } from '../../context/LanguageContext';

const StatItem = ({ num, label }) => {
    const [ref, isIntersecting] = useIntersectionObserver();

    // Parse number from string (e.g., "+10k" -> target 10 or 10000)
    // For simplicity, let's just animate a fixed number if provided, or parse straightforward integers.
    // If num is "10k", we animate to 10 and append 'k'.

    // Strategy: Pass raw numeric target and display string parts manually if needed.
    // But to keep it simple with existing data structure, let's extract digits.
    const numericPart = parseInt(num.replace(/\D/g, ''));
    const count = useCounter(isIntersecting ? numericPart : 0, 2000);

    // Reconstruct string
    const displayNum = num.replace(/\d+/, count);

    return (
        <div ref={ref}>
            <div className="stat-number">{displayNum}</div>
            <div className="stat-label">{label}</div>
        </div>
    );
};

const StatsSection = () => {
    const { t } = useLanguage();
    const labels = t('stats.items');

    const nums = ["+10k", "+500", "+1000", "95%"];

    const stats = labels.map((item, index) => ({
        label: item.label,
        num: nums[index]
    }));

    return (
        <section className="stats-section">
            <div className="container">
                <div className="section-header" style={{ marginBottom: '3rem' }}>
                    <h2 className="section-title" style={{ color: 'white' }}>{t('stats.title')}</h2>
                </div>
                <div className="stats-grid">
                    {stats.map((stat, index) => (
                        <StatItem key={index} {...stat} />
                    ))}
                </div>
            </div>
        </section>
    );
};

export default StatsSection;
