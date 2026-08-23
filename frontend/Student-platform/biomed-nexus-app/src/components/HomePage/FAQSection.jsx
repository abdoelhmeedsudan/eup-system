import React, { useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';

const FAQSection = () => {
    const { t } = useLanguage();
    const [openIndex, setOpenIndex] = useState(null);

    const toggleFAQ = (index) => {
        setOpenIndex(openIndex === index ? null : index);
    };

    const faqs = t('faq.items');

    return (
        <section className="container" style={{ marginBottom: '4rem' }}>
            <div className="section-header">
                <h2 className="section-title">{t('faq.title')}</h2>
            </div>
            <div className="faq-grid">
                {faqs.map((faq, index) => (
                    <div
                        key={index}
                        className={`faq-item ${openIndex === index ? 'active' : ''}`}
                        onClick={() => toggleFAQ(index)}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div className="faq-question" style={{ marginBottom: 0 }}>{faq.q}</div>
                            <span className="faq-icon" style={{ color: 'var(--primary)' }}>▼</span>
                        </div>
                        <div className="faq-answer">
                            <p style={{ color: 'var(--text-secondary)' }}>{faq.a}</p>
                        </div>
                    </div>
                ))}
            </div>
        </section>
    );
};

export default FAQSection;
