import axios, { type AxiosRequestConfig } from "axios";
import { buildApiError } from "../utils/apiError";

const ROOT_URL = import.meta.env.VITE_API_URL as string;
const API_BASE_URL = `${ROOT_URL}/api`;

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: { "Content-Type": "application/json" },
  timeout: 15000,
});

// Uploaded file URLs come back relative (e.g. "/uploads/{guid}{ext}") — resolve them against the API host for display.
export function toAbsoluteFileUrl(url?: string | null): string {
  if (!url) return "";
  if (/^https?:\/\//i.test(url)) return url;
  const path = url.startsWith("/") ? url : `/${url}`;
  return `${ROOT_URL}${path}`;
}

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;

  if (config.data instanceof FormData) {
    // Let the browser/axios set multipart/form-data with the correct boundary.
    delete config.headers["Content-Type"];
  }

  return config;
});

apiClient.interceptors.response.use(
  (res) => res.data,
  (err) => {
    // Handle 401 Unauthorized - redirect to login
    if (err.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      localStorage.removeItem("expiresAt");
      // Use window.location for redirect outside React component
      if (globalThis.window !== undefined) {
        globalThis.window.location.href = "/auth/login";
      }
    }
    return Promise.reject(buildApiError(err));
  }
);

interface LoginResponse {
  success: boolean;
  data?: {
    token: string;
    expiresAtUtc: string;
  };
  errors?: string[];
  message?: string;
}

export async function login(email: string, password: string): Promise<{ token: string; expiresAt: Date }> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 15000);

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/Auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, password }),
      signal: controller.signal,
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") {
      throw new Error("انتهت مهلة الاتصال، حاول مرة أخرى");
    }
    throw new Error("تعذر الاتصال بالخادم، تأكد من اتصالك بالإنترنت وحاول مرة أخرى");
  } finally {
    clearTimeout(timeoutId);
  }

  let data: LoginResponse;
  try {
    data = await response.json();
  } catch {
    throw new Error("حدث خطأ أثناء تسجيل الدخول، حاول مرة أخرى");
  }

  if (response.ok && data.success && data.data) {
    const token = data.data.token;
    const expiresAt = new Date(data.data.expiresAtUtc);
    return { token, expiresAt };
  }

  const errorMessage = data.errors?.length
    ? data.errors.join(", ")
    : data.message || "فشل تسجيل الدخول، تحقق من البريد الإلكتروني وكلمة المرور";
  throw new Error(errorMessage);
}

// The response interceptor above unwraps every response to its envelope body (res.data),
// but Axios's own types don't reflect that — they still say Promise<AxiosResponse<T>>.
// `api` re-types each method so callers get the real runtime shape (T) directly, with no `as any` casts needed.
export const api = {
  get: <T,>(url: string, config?: AxiosRequestConfig): Promise<T> => apiClient.get<T, T>(url, config),
  post: <T,>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> =>
    apiClient.post<T, T>(url, data, config),
  put: <T,>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> =>
    apiClient.put<T, T>(url, data, config),
  delete: <T,>(url: string, config?: AxiosRequestConfig): Promise<T> => apiClient.delete<T, T>(url, config),
};

export default apiClient;
