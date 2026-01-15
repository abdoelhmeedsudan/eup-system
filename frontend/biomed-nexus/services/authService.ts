// Simple Auth Service for React/Vite app
// Checks authentication status and manages token

export const isAuthenticated = (): boolean => {
  if (typeof window === 'undefined') return false;
  const token = localStorage.getItem('auth_token') || sessionStorage.getItem('auth_token');
  return !!token;
};

export const getAuthToken = (): string | null => {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('auth_token') || sessionStorage.getItem('auth_token');
};

export const setAuthToken = (token: string, rememberMe: boolean = false): void => {
  if (typeof window === 'undefined') return;
  if (rememberMe) {
    localStorage.setItem('auth_token', token);
  } else {
    sessionStorage.setItem('auth_token', token);
  }
};

export const removeAuthToken = (): void => {
  if (typeof window === 'undefined') return;
  localStorage.removeItem('auth_token');
  sessionStorage.removeItem('auth_token');
};

// This function is no longer needed as we use state management for routing
// Keeping for backward compatibility but it won't be used
export const redirectToLogin = (): void => {
  // This is now handled by App.tsx state management
  console.warn('redirectToLogin is deprecated. Use App state management instead.');
};
