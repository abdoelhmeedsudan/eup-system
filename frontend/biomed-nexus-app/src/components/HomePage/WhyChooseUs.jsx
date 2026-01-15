import React from 'react';
import { useLanguage } from '../../context/LanguageContext';

const WhyChooseUs = () => {
    const { t } = useLanguage();

    // Icons array to map with translations
    const icons = ["📚", "💻", "🌍", "📈"];
    const items = t('features.items');

    // Combine icons with translated items
    const features = items.map((item, index) => ({
        ...item,
        icon: icons[index]
    }));

    return (
        <section style={{ backgroundColor: 'var(--bg-section)' }}>
            <div className="container">
                <div className="section-header">
                    <h2 className="section-title">{t('features.title')}</h2>
                </div>
                <div className="features-grid">
                    {features.map((feature, index) => (
                        <div key={index} className="feature-card">
                            <div className="feature-icon">{feature.icon}</div>
                            <h3>{feature.title}</h3>
                            <p style={{ marginTop: '0.5rem', color: 'var(--text-secondary)' }}>{feature.desc}</p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default WhyChooseUs;
