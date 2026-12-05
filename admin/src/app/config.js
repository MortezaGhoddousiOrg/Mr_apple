import axios from "axios";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL;

export const api = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
  timeout: 10000,
});

export const MEDIA_URL = BASE_URL;

// آدرس سایت مشتریان (برای دکمه «مشاهده در سایت»)
export const CLIENT_URL = (
  process.env.NEXT_PUBLIC_CLIENT_URL ||
  (process.env.NODE_ENV === "production"
    ? "https://mr-apple.ir"
    : "http://localhost:3000")
).replace(/\/+$/, "");

api.interceptors.request.use(
  (config) => {
    const token = document.cookie
      .split("; ")
      .find((row) => row.startsWith("admin_access_token="))
      ?.split("=")[1];

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

export default api;