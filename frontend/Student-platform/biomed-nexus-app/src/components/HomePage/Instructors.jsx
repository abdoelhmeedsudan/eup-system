import React, { useEffect, useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { instructorService } from '../../services/instructorService';

const Instructors = () => {
    const { t } = useLanguage();
    const [instructors, setInstructors] = useState(null); // null = not loaded yet

    useEffect(() => {
        let active = true;

        const fetchInstructors = async () => {
            try {
                const res = await instructorService.getAll({ pageNumber: 1, pageSize: 12 });
                const items = res?.data?.items ?? [];
                if (active) setInstructors(items);
            } catch (err) {
                console.error('Failed to load instructors from API:', err);
                if (active) setInstructors([]);
            }
        };

        fetchInstructors();
        return () => { active = false; };
    }, []);

    const roles = t('instructors.roles');

    // Prefer live API instructors; fall back to the static translation
    // list when the API is unreachable or has no instructors yet.
    const displayInstructors = (instructors && instructors.length > 0)
        ? instructors.map((i) => ({
            id: i.id,
            name: i.fullName,
            role: i.bio || t('instructors.default_role'),
            image: i.profileImageUrl,
        }))
        : [
            { name: "Dr. Mohammed Ali", role: roles[0] },
            { name: "Eng. Laila Hassan", role: roles[1] },
            { name: "Eng. Omar Khaled", role: roles[2] }
        ];

    return (
        <section style={{ backgroundColor: 'var(--bg-section)' }}>
            <div className="container">
                <div className="section-header">
                    <h2 className="section-title">{t('instructors.title')}</h2>
                    <p className="section-desc">{t('instructors.desc')}</p>
                </div>
                <div className="instructors-grid">
                    {displayInstructors.map((inst, index) => (
                        <div key={inst.id ?? index} className="instructor-card">
                            {inst.image ? (
                                <div
                                    className="instructor-image"
                                    style={{ backgroundImage: `url(${inst.image})`, backgroundSize: 'cover', backgroundPosition: 'center' }}
                                />
                            ) : (
                                <div className="instructor-image"></div>
                            )}
                            <h3>{inst.name}</h3>
                            <p style={{ color: 'var(--primary)', marginTop: '0.25rem' }}>{inst.role}</p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default Instructors;
