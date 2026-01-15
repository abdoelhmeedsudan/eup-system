// Authentication Service for React/Vite
// Handles all authentication-related API calls

import { apiPost, setAuthToken, removeAuthToken } from './apiClient';
import type { ApiResponse } from './apiClient';
import type {
  LoginRequest,
  RegisterRequest,
  ForgotPasswordRequest,
  ResetPasswordRequest,
  ChangePasswordRequest,
  ConfirmEmailRequest,
  ResendVerificationRequest,
  AuthResponse,
} from './apiTypes';

/**
 * Register a new user
 */
export const register = async (
  data: RegisterRequest
): Promise<ApiResponse<AuthResponse>> => {
  try {
    const response = await apiPost<ApiResponse<AuthResponse>>(
      '/api/Auth/register',
      data,
      false // No auth required for registration
    );

    // If registration successful and token is provided, store it
    if (response.data?.token) {
      setAuthToken(response.data.token);
    }

    return response;
  } catch (error) {
    throw error;
  }
};

/**
 * Login user
 */
export const login = async (
  data: LoginRequest,
  rememberMe: boolean = false
): Promise<ApiResponse<AuthResponse>> => {
  try {
    const response = await apiPost<ApiResponse<AuthResponse>>(
      '/api/Auth/login',
      data,
      false // No auth required for login
    );

    // Store token if login successful
    if (response.data?.token) {
      setAuthToken(response.data.token, rememberMe);
    }

    return response;
  } catch (error) {
    throw error;
  }
};

/**
 * Logout user
 */
export const logout = (): void => {
  removeAuthToken();
};

/**
 * Forgot password - Request password reset
 */
export const forgotPassword = async (
  data: ForgotPasswordRequest
): Promise<ApiResponse> => {
  try {
    return await apiPost<ApiResponse>(
      '/api/Auth/forgot-password',
      data,
      false
    );
  } catch (error) {
    throw error;
  }
};

/**
 * Reset password - Set new password with code/token
 */
export const resetPassword = async (
  data: ResetPasswordRequest
): Promise<ApiResponse> => {
  try {
    return await apiPost<ApiResponse>(
      '/api/Auth/reset-password',
      data,
      false
    );
  } catch (error) {
    throw error;
  }
};

/**
 * Change password - Change password for authenticated user
 */
export const changePassword = async (
  data: ChangePasswordRequest
): Promise<ApiResponse> => {
  try {
    return await apiPost<ApiResponse>(
      '/api/Auth/change-password',
      data,
      true // Requires authentication
    );
  } catch (error) {
    throw error;
  }
};

/**
 * Confirm email - Verify email with token
 */
export const confirmEmail = async (
  data: ConfirmEmailRequest
): Promise<ApiResponse> => {
  try {
    return await apiPost<ApiResponse>(
      '/api/Auth/confirm-email',
      data,
      false
    );
  } catch (error) {
    throw error;
  }
};

/**
 * Resend verification email
 */
export const resendVerification = async (
  data: ResendVerificationRequest
): Promise<ApiResponse> => {
  try {
    return await apiPost<ApiResponse>(
      '/api/Auth/resend-verification',
      data,
      false
    );
  } catch (error) {
    throw error;
  }
};

/**
 * Check if user is authenticated
 */
export const isAuthenticated = (): boolean => {
  if (typeof window === 'undefined') return false;
  const token = localStorage.getItem('auth_token') || sessionStorage.getItem('auth_token');
  return !!token;
};

/**
 * Get current auth token
 */
export const getCurrentToken = (): string | null => {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('auth_token') || sessionStorage.getItem('auth_token');
};
