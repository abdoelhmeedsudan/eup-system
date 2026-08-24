import React, { createContext, useContext, useMemo, useState, useCallback } from 'react';
import { decodeJwt } from '../utils/jwt';

const AuthContext = createContext();

const buildUser = (token) => {
    if (!token) return null;
    const claims = decodeJwt(token);
    if (!claims) return null;

    // "exp" is in seconds since epoch; treat a missing/expired token as logged out.
    if (claims.exp && claims.exp * 1000 < Date.now()) return null;

    return {
        id: claims.sub,
        email: claims.email,
    };
};

export const AuthProvider = ({ children }) => {
    const [token, setToken] = useState(() => localStorage.getItem('token'));
    const user = useMemo(() => buildUser(token), [token]);

    const login = useCallback((newToken, expiresAtUtc) => {
        localStorage.setItem('token', newToken);
        if (expiresAtUtc) localStorage.setItem('tokenExpiresAt', expiresAtUtc);
        setToken(newToken);
    }, []);

    const logout = useCallback(() => {
        localStorage.removeItem('token');
        localStorage.removeItem('tokenExpiresAt');
        setToken(null);
    }, []);

    const value = { user, isAuthenticated: !!user, login, logout };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
