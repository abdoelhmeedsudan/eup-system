import React from 'react';
import { useLanguage } from '../../context/LanguageContext';

const Testimonials = () => {
    const { t } = useLanguage();

    // Names usually shouldn't change much but let's just stick to the text content translation.
    const names = ["Sarah Ahmed", "Omar Youssef", "Mona Saeed"];
    const items = t('testimonials.items');

    const testimonials = items.map((item, index) => ({
        ...item,
        name: names[index]
    }));

    return (
        <section className="container">
            <div className="section-header">
                <h2 className="section-title">{t('testimonials.title')}</h2>
            </div>
            <div className="testimonials-grid">
                {testimonials.map((item, index) => (
                    <div key={index} className="testimonial-card">
                        <p className="testimonial-content">"{item.text}"</p>
                        <div className="testimonial-author">
                            <div className="author-image"></div>
                            <div>
                                <h4 style={{ fontSize: '1rem', fontWeight: '700' }}>{item.name}</h4>
                                <span style={{ fontSize: '0.875rem', color: 'var(--text-light)' }}>{item.role}</span>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </section>
    );
};

export default Testimonials;
