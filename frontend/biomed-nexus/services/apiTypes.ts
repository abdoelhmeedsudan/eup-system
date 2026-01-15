// API Types based on OpenAPI specification

export interface ForgotPasswordRequest {
  email?: string | null;
  fullName?: string | null;
}

export interface RegisterRequest {
  fullName?: string | null;
  email?: string | null;
  password?: string | null;
}

export interface ResendVerificationRequest {
  email?: string | null;
}

export interface ConfirmEmailRequest {
  email?: string | null;
  token?: string | null;
}

export interface LoginRequest {
  email?: string | null;
  password?: string | null;
}

export interface ResetPasswordRequest {
  email?: string | null;
  fullName?: string | null;
  codeOrToken?: string | null;
  newPassword?: string | null;
}

export interface ChangePasswordRequest {
  email?: string | null;
  fullName?: string | null;
  currentPassword?: string | null;
  newPassword?: string | null;
}

export interface WeatherForecast {
  date: string;
  temperatureC: number;
  temperatureF: number;
  summary?: string | null;
}

// Auth Response
export interface AuthResponse {
  token?: string;
  refreshToken?: string;
  expiresIn?: number;
  user?: {
    id: string;
    email: string;
    fullName: string;
  };
}
