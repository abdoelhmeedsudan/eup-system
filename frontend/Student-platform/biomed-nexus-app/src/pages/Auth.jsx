import React, { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import apiClient from '../services/apiClient';

const inputStyle = {
    width: '100%',
    padding: '0.75rem',
    borderRadius: 'var(--radius-md)',
    border: '1px solid #cbd5e1',
    fontSize: '1rem',
    fontFamily: 'inherit'
};

const labelStyle = { display: 'block', marginBottom: '0.5rem', fontWeight: '500' };

const Auth = () => {
    const { t } = useLanguage();
    const { login } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const [activeTab, setActiveTab] = useState(location.pathname === '/login' ? 'login' : 'register');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(false);

    const [loginData, setLoginData] = useState({ email: '', password: '' });
    const [registerData, setRegisterData] = useState({
        name: '', email: '', password: '', confirmPassword: ''
    });

    const switchTab = (tab) => {
        setActiveTab(tab);
        setError('');
        setSuccess('');
        navigate(tab === 'login' ? '/login' : '/register', { replace: true });
    };

    const handleLoginChange = (e) => {
        setLoginData({ ...loginData, [e.target.name]: e.target.value });
        setError('');
    };

    const handleRegisterChange = (e) => {
        setRegisterData({ ...registerData, [e.target.name]: e.target.value });
        setError('');
    };

    const handleLoginSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            const response = await apiClient.post('/Auth/login', {
                email: loginData.email,
                password: loginData.password
            });

            if (response.success) {
                login(response.data.token, response.data.expiresAtUtc);
                navigate('/');
            } else {
                setError(response.message || 'Login failed. Please try again.');
            }
        } catch (err) {
            setError(err?.message || 'Invalid email or password.');
        } finally {
            setLoading(false);
        }
    };

    const handleRegisterSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        if (registerData.password !== registerData.confirmPassword) {
            setError('Passwords do not match');
            setLoading(false);
            return;
        }

        try {
            const response = await apiClient.post('/Auth/register', {
                fullName: registerData.name,
                email: registerData.email,
                password: registerData.password
            });

            if (response.success) {
                setLoginData({ email: registerData.email, password: '' });
                setSuccess(t('register.success'));
                switchTab('login');
            } else {
                setError(response.message || 'Registration failed. Please try again.');
            }
        } catch (err) {
            setError(err?.message || err?.response?.data?.message || 'An error occurred. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'var(--bg-section)',
            padding: '2rem'
        }}>
            <div style={{
                background: 'var(--bg-card)',
                padding: '2.5rem',
                borderRadius: 'var(--radius-lg)',
                boxShadow: 'var(--shadow-lg)',
                maxWidth: '500px',
                width: '100%'
            }}>
                <div style={{ display: 'flex', marginBottom: '2rem', borderRadius: 'var(--radius-md)', overflow: 'hidden', border: '1px solid #cbd5e1' }}>
                    <button
                        type="button"
                        onClick={() => switchTab('login')}
                        style={{
                            flex: 1,
                            padding: '0.75rem',
                            fontWeight: '600',
                            cursor: 'pointer',
                            border: 'none',
                            background: activeTab === 'login' ? 'var(--primary)' : 'transparent',
                            color: activeTab === 'login' ? '#fff' : 'var(--text-main)'
                        }}
                    >
                        {t('auth.tab_login')}
                    </button>
                    <button
                        type="button"
                        onClick={() => switchTab('register')}
                        style={{
                            flex: 1,
                            padding: '0.75rem',
                            fontWeight: '600',
                            cursor: 'pointer',
                            border: 'none',
                            background: activeTab === 'register' ? 'var(--primary)' : 'transparent',
                            color: activeTab === 'register' ? '#fff' : 'var(--text-main)'
                        }}
                    >
                        {t('auth.tab_register')}
                    </button>
                </div>

                <h2 style={{ textAlign: 'center', marginBottom: '0.5rem', color: 'var(--text-main)' }}>
                    {t(activeTab === 'login' ? 'login.title' : 'register.title')}
                </h2>
                <p style={{ textAlign: 'center', marginBottom: '2rem', color: 'var(--text-secondary)' }}>
                    {t(activeTab === 'login' ? 'login.desc' : 'register.desc')}
                </p>

                {error && (
                    <div style={{
                        padding: '0.75rem', marginBottom: '1rem', borderRadius: 'var(--radius-md)',
                        backgroundColor: '#fee2e2', border: '1px solid #fecaca', color: 'var(--danger)', fontSize: '0.875rem'
                    }}>
                        {error}
                    </div>
                )}

                {success && (
                    <div style={{
                        padding: '0.75rem', marginBottom: '1rem', borderRadius: 'var(--radius-md)',
                        backgroundColor: '#dcfce7', border: '1px solid #bbf7d0', color: 'var(--success)', fontSize: '0.875rem'
                    }}>
                        {success}
                    </div>
                )}

                {activeTab === 'login' ? (
                    <form onSubmit={handleLoginSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                        <div>
                            <label style={labelStyle}>{t('login.email_label')}</label>
                            <input
                                type="email"
                                name="email"
                                value={loginData.email}
                                onChange={handleLoginChange}
                                placeholder={t('login.email_placeholder')}
                                required
                                style={inputStyle}
                            />
                        </div>
                        <div>
                            <label style={labelStyle}>{t('login.password_label')}</label>
                            <input
                                type="password"
                                name="password"
                                value={loginData.password}
                                onChange={handleLoginChange}
                                placeholder={t('login.password_placeholder')}
                                required
                                style={inputStyle}
                            />
                        </div>
                        <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={loading}
                            style={{ width: '100%', padding: '1rem', opacity: loading ? 0.6 : 1, cursor: loading ? 'not-allowed' : 'pointer' }}
                        >
                            {loading ? '...' : t('login.submit_btn')}
                        </button>
                    </form>
                ) : (
                    <form onSubmit={handleRegisterSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                        <div>
                            <label style={labelStyle}>{t('register.name_label')}</label>
                            <input
                                type="text"
                                name="name"
                                value={registerData.name}
                                onChange={handleRegisterChange}
                                placeholder={t('register.name_placeholder')}
                                required
                                style={inputStyle}
                            />
                        </div>
                        <div>
                            <label style={labelStyle}>{t('register.email_label')}</label>
                            <input
                                type="email"
                                name="email"
                                value={registerData.email}
                                onChange={handleRegisterChange}
                                placeholder={t('register.email_placeholder')}
                                required
                                style={inputStyle}
                            />
                        </div>
                        <div>
                            <label style={labelStyle}>{t('register.password_label')}</label>
                            <input
                                type="password"
                                name="password"
                                value={registerData.password}
                                onChange={handleRegisterChange}
                                placeholder={t('register.password_placeholder')}
                                required
                                style={inputStyle}
                            />
                        </div>
                        <div>
                            <label style={labelStyle}>{t('register.confirm_password_label')}</label>
                            <input
                                type="password"
                                name="confirmPassword"
                                value={registerData.confirmPassword}
                                onChange={handleRegisterChange}
                                placeholder={t('register.confirm_password_placeholder')}
                                required
                                style={inputStyle}
                            />
                        </div>
                        <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={loading}
                            style={{ width: '100%', padding: '1rem', opacity: loading ? 0.6 : 1, cursor: loading ? 'not-allowed' : 'pointer' }}
                        >
                            {loading ? '...' : t('register.submit_btn')}
                        </button>
                    </form>
                )}

                <div style={{ marginTop: '1.5rem', textAlign: 'center' }}>
                    <Link to="/" style={{ color: 'var(--primary)', fontWeight: '500' }}>
                        ← {t('auth.back_home')}
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default Auth;
