import axios from "axios";

export const api = axios.create({
  baseURL: "/api",
  withCredentials: true,
});

/** Unwrap the standard `{ success, data }` backend response envelope. */
export const unwrap = (res) => res.data.data;

// Keep access token in memory only to mitigate XSS token theft.
let accessToken = null;

export const setAccessToken = (token) => {
  accessToken = token;
};

export const getAccessToken = () => accessToken;

api.interceptors.request.use((config) => {
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

/**
 * Deduplicate concurrent token refresh calls using a shared promise.
 * Uses plain axios instead of `api` to avoid an infinite 401 interceptor loop.
 */
let refreshPromise = null;

export const refreshSession = () => {
  if (!refreshPromise) {
    refreshPromise = axios
      .post("/api/auth/refresh", null, { withCredentials: true })
      .then((res) => {
        const { accessToken: nextToken, user } = res.data.data;
        setAccessToken(nextToken);
        return { accessToken: nextToken, user };
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
};

let onAuthFail = () => {};

export const setOnAuthFail = (fn) => {
  onAuthFail = fn;
};

const AUTH_URLS = ["/auth/login", "/auth/register", "/auth/refresh"];

api.interceptors.response.use(
  (res) => res,
  async (err) => {
    const original = err.config;
    const isAuthCall = AUTH_URLS.some((url) => original?.url?.startsWith(url));

    if (err.response?.status === 401 && original && !original._retry && !isAuthCall) {
      original._retry = true;
      try {
        await refreshSession();
        return api(original);
      } catch (refreshErr) {
        onAuthFail();
        return Promise.reject(refreshErr);
      }
    }

    return Promise.reject(err);
  },
);

export const getErrorMessage = (err) =>
  err.response?.data?.error?.message ||
  err.response?.data?.message ||
  err.message ||
  "Something went wrong";
