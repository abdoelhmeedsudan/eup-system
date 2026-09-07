import axios from "axios";

export const ROOT_URL = import.meta.env.VITE_API_URL;

const apiClient = axios.create({
  baseURL: `${ROOT_URL}/api`,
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
  (err) => Promise.reject(err?.response?.data ?? err)
);

export default apiClient;
