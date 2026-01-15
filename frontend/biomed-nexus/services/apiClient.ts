// API Client for EUP API
// Base configuration and HTTP client utilities

export const API_BASE_URL = import.meta.env.VITE_API_URL || import.meta.env.API_URL || 'https://api.example.com';

export interface RequestConfig {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  headers?: Record<string, string>;
  body?: any;
  requiresAuth?: boolean;
}

export interface ApiResponse<T = any> {
  data?: T;
  success: boolean;
  message?: string;
  errors?: string[];
}

export class ApiError extends Error {
  constructor(
    public status: number,
    public statusText: string,
    public data?: any
  ) {
    super(`API Error: ${status} ${statusText}`);
    this.name = 'ApiError';
  }
}

// Get authentication token from storage
const getAuthToken = (): string | null => {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('auth_token') || sessionStorage.getItem('auth_token');
};

// Set authentication token
export const setAuthToken = (token: string, rememberMe: boolean = false): void => {
  if (typeof window === 'undefined') return;
  if (rememberMe) {
    localStorage.setItem('auth_token', token);
  } else {
    sessionStorage.setItem('auth_token', token);
  }
};

// Remove authentication token
export const removeAuthToken = (): void => {
  if (typeof window === 'undefined') return;
  localStorage.removeItem('auth_token');
  sessionStorage.removeItem('auth_token');
};

// Main API client function
export const apiClient = async <T = any>(
  endpoint: string,
  config: RequestConfig = {}
): Promise<T> => {
  const {
    method = 'GET',
    headers = {},
    body,
    requiresAuth = true,
  } = config;

  // Build URL
  const url = endpoint.startsWith('http') ? endpoint : `${API_BASE_URL}${endpoint}`;

  // Prepare headers
  const requestHeaders: HeadersInit = {
    'Content-Type': 'application/json',
    ...headers,
  };

  // Add authorization header if required
  if (requiresAuth) {
    const token = getAuthToken();
    if (token) {
      requestHeaders['Authorization'] = `Bearer ${token}`;
    }
  }

  // Prepare request options
  const requestOptions: RequestInit = {
    method,
    headers: requestHeaders,
  };

  // Add body for POST, PUT, PATCH requests
  if (body && ['POST', 'PUT', 'PATCH'].includes(method)) {
    requestOptions.body = JSON.stringify(body);
  }

  try {
    const response = await fetch(url, requestOptions);

    // Handle non-JSON responses
    const contentType = response.headers.get('content-type');
    if (!contentType?.includes('application/json')) {
      if (response.ok) {
        return {} as T;
      }
      throw new ApiError(response.status, response.statusText);
    }

    const data = await response.json();

    // Handle error responses
    if (!response.ok) {
      throw new ApiError(
        response.status,
        response.statusText,
        data
      );
    }

    return data as T;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }

    // Network or other errors
    throw new Error(
      error instanceof Error ? error.message : 'Network error occurred'
    );
  }
};

// Convenience methods
export const apiGet = <T = any>(endpoint: string, requiresAuth: boolean = true) =>
  apiClient<T>(endpoint, { method: 'GET', requiresAuth });

export const apiPost = <T = any>(
  endpoint: string,
  body?: any,
  requiresAuth: boolean = true
) => apiClient<T>(endpoint, { method: 'POST', body, requiresAuth });

export const apiPut = <T = any>(
  endpoint: string,
  body?: any,
  requiresAuth: boolean = true
) => apiClient<T>(endpoint, { method: 'PUT', body, requiresAuth });

export const apiDelete = <T = any>(endpoint: string, requiresAuth: boolean = true) =>
  apiClient<T>(endpoint, { method: 'DELETE', requiresAuth });
