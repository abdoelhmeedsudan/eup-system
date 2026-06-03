import { createContext, useContext, useEffect, useState, useCallback, useMemo, ReactNode } from 'react';
import { Profile } from '../lib/supabase';
import { login } from '../services/apiClient';

export interface User {
  id: string;
  email: string;
  name?: string;
}

interface AuthContextType {
  user: User | null;
  profile: Profile | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, fullName: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  readonly children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  const checkAuth = useCallback(async () => {
    try {
      const token = localStorage.getItem('token');
      const userData = localStorage.getItem('user');
      
      if (token && userData) {
        // Check if token is expired
        const expiresAt = localStorage.getItem('expiresAt');
        if (expiresAt && new Date(expiresAt) > new Date()) {
          const parsedUser = JSON.parse(userData);
          setUser(parsedUser);
          // You can load profile here if needed from API
        } else {
          // Token expired, clear storage
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          localStorage.removeItem('expiresAt');
          setUser(null);
        }
      } else {
        setUser(null);
      }
    } catch (err) {
      console.error('Error checking auth:', err);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  const signIn = useCallback(async (email: string, password: string) => {
    const result = await login(email, password);
    
    // Store token and expiration
    localStorage.setItem('token', result.token);
    localStorage.setItem('expiresAt', result.expiresAt.toISOString());
    
    // Create user object from email (you may want to get more user data from API)
    const userData: User = {
      id: email, // You might want to get actual user ID from API response
      email: email,
    };
    
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
  }, []);

  const signUp = useCallback(async (_email: string, _password: string, _fullName: string) => {
    // If you have a signup endpoint, implement it here
    // For now, we'll just throw an error
    throw new Error('تسجيل المستخدمين الجدد غير متاح حالياً');
  }, []);

  const signOut = useCallback(async () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('expiresAt');
    setUser(null);
    setProfile(null);
  }, []);

  const value = useMemo(
    () => ({ user, profile, loading, signIn, signUp, signOut }),
    [user, profile, loading, signIn, signUp, signOut]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
