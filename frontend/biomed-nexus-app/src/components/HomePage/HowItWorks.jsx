import React from 'react';
import { useLanguage } from '../../context/LanguageContext';

const HowItWorks = () => {
    const { t } = useLanguage();
    const items = t('how_it_works.steps');

    // Add numbers
    const steps = items.map((item, index) => ({
        ...item,
        num: index + 1
    }));

    return (
        <section className="container">
            <div className="section-header">
                <h2 className="section-title">{t('how_it_works.title')}</h2>
            </div>
            <div className="steps-container">
                {steps.map((step, index) => (
                    <div key={index} className="step-card">
                        <div className="step-number">{step.num}</div>
                        <h3>{step.title}</h3>
                        <p style={{ marginTop: '0.5rem', color: 'var(--text-secondary)' }}>{step.desc}</p>
                    </div>
                ))}
            </div>
        </section>
    );
};

export default HowItWorks;
