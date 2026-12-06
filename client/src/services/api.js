import axios from "axios";

const resolvedHostname = typeof window !== "undefined" ? window.location.hostname : "localhost";
const fallbackHost = resolvedHostname && resolvedHostname !== "localhost" ? resolvedHostname : "localhost";
const configuredBaseUrl = import.meta.env.VITE_API_URL?.trim();

const API = axios.create({
  baseURL: configuredBaseUrl || `http://${fallbackHost}:5000/api`
});

let unauthorizedHandler = null;

const isAuthRoute = url => {
  if (!url) {
    return false;
  }

  return [
    "/auth/login",
    "/auth/register",
    "/auth/resend-verification",
    "/auth/forgot-password",
    "/auth/reset-password",
    "/auth/verify-email"
  ].some(path => url.includes(path));
};

export const setUnauthorizedHandler = handler => {
  unauthorizedHandler = handler;
};

API.interceptors.request.use(config => {
  const token = localStorage.getItem("token");

  if (token) {
    config.headers.Authorization = token;
  }

  return config;
});

API.interceptors.response.use(
  response => response,
  error => {
    const token = localStorage.getItem("token");
    const requestUrl = error?.config?.url || "";

    if (error?.response?.status === 401 && token && !isAuthRoute(requestUrl)) {
      unauthorizedHandler?.(error);
    }

    return Promise.reject(error);
  }
);

export const getPayload = response => response?.data?.data ?? response?.data;

export const getMessage = error =>
  error?.response?.data?.message ||
  error?.response?.data?.error ||
  error?.message ||
  "Something went wrong.";

export default API;
