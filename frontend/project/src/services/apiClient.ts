import axios from "axios";

const apiClient = axios.create({
  baseURL: "http://localhost:5027/api",
  headers: { "Content-Type": "application/json" },
  timeout: 15000,
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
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
    return Promise.reject(err?.response?.data ?? err);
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
  const response = await fetch("http://localhost:5027/api/Auth/login", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email, password }),
  });

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  const data: LoginResponse = await response.json();

  if (data.success && data.data) {
    const token = data.data.token;
    const expiresAt = new Date(data.data.expiresAtUtc);
    return { token, expiresAt };
  } else {
    const errorMessage = data.errors ? data.errors.join(", ") : data.message || "حدث خطأ أثناء تسجيل الدخول";
    throw new Error(errorMessage);
  }
}

export default apiClient;
