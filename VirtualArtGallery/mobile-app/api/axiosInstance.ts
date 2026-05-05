import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE_URL, STORAGE_KEYS } from '@/utils/constants';

// ── Token helpers ─────────────────────────────────────────────────────────────
const getTokens = async (): Promise<{ accessToken: string | null; refreshToken: string | null }> => {
  try {
    const stored = await AsyncStorage.getItem(STORAGE_KEYS.AUTH);
    if (!stored) return { accessToken: null, refreshToken: null };
    const parsed = JSON.parse(stored);
    return {
      accessToken: parsed.state?.accessToken ?? null,
      refreshToken: parsed.state?.refreshToken ?? null,
    };
  } catch {
    return { accessToken: null, refreshToken: null };
  }
};

const updateTokens = async (accessToken: string, refreshToken: string): Promise<void> => {
  try {
    const stored = await AsyncStorage.getItem(STORAGE_KEYS.AUTH);
    if (!stored) return;
    const parsed = JSON.parse(stored);
    parsed.state.accessToken = accessToken;
    parsed.state.refreshToken = refreshToken;
    await AsyncStorage.setItem(STORAGE_KEYS.AUTH, JSON.stringify(parsed));
  } catch {}
};

const clearAuth = async (): Promise<void> => {
  await AsyncStorage.removeItem(STORAGE_KEYS.AUTH);
};

const PUBLIC_ENDPOINTS = [
  '/api/auth/login',
  '/api/auth/register',
  '/api/auth/forgot-password',
  '/api/auth/reset-password',
  '/api/artworks/search',
  '/api/artworks/suggestions',
  '/api/galleries',
  '/api/galleries/search',
];

const isPublic = (url?: string): boolean => {
  if (!url) return false;
  return PUBLIC_ENDPOINTS.some((e) => url.includes(e));
};

// ── Instance ──────────────────────────────────────────────────────────────────
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

// ── Request interceptor ───────────────────────────────────────────────────────
api.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    if (isPublic(config.url)) return config;
    const { accessToken } = await getTokens();
    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// ── Response interceptor (token refresh) ─────────────────────────────────────
let isRefreshing = false;
let failedQueue: Array<{ resolve: (t: string) => void; reject: (e: unknown) => void }> = [];

const processQueue = (error: unknown, token: string | null) => {
  failedQueue.forEach(({ resolve, reject }) => {
    if (error) reject(error);
    else resolve(token!);
  });
  failedQueue = [];
};

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

    if (error.response?.status !== 401 || original._retry) {
      return Promise.reject(error);
    }

    if (isPublic(original.url) || original.url?.includes('/api/auth/refresh-token')) {
      return Promise.reject(error);
    }

    const { refreshToken, accessToken } = await getTokens();
    if (!refreshToken) {
      await clearAuth();
      return Promise.reject(error);
    }

    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        failedQueue.push({ resolve, reject });
      }).then((token) => {
        original.headers.Authorization = `Bearer ${token}`;
        return api(original);
      });
    }

    original._retry = true;
    isRefreshing = true;

    try {
      const { data } = await axios.post(`${API_BASE_URL}/api/auth/refresh-token`, {
        accessToken,
        refreshToken,
      });
      await updateTokens(data.accessToken, data.refreshToken);
      api.defaults.headers.common.Authorization = `Bearer ${data.accessToken}`;
      processQueue(null, data.accessToken);
      original.headers.Authorization = `Bearer ${data.accessToken}`;
      return api(original);
    } catch (refreshError) {
      processQueue(refreshError, null);
      await clearAuth();
      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
    }
  },
);

export default api;
