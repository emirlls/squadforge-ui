import axios, { type InternalAxiosRequestConfig } from 'axios';
import { tokenManager } from '@/shared/auth/tokenManager';
import { env } from '@/shared/config/env';
import { currentLanguage } from '@/shared/i18n';
import { toApiError } from './errors';

interface RetriableRequestConfig extends InternalAxiosRequestConfig {
  _retried?: boolean;
}

/**
 * HTTP client for the SquadForge / ABP REST API.
 * - attaches the bearer token (refreshing it first when it is about to expire) and Accept-Language,
 * - retries once with a refreshed token on 401,
 * - turns every failure into an ApiError carrying ABP's localized message.
 */
export const http = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: 30_000,
  headers: {
    Accept: 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
  },
});

http.interceptors.request.use(async (config) => {
  const token = await tokenManager.getValidAccessToken();
  if (token) {
    config.headers.set('Authorization', `Bearer ${token}`);
  }
  config.headers.set('Accept-Language', currentLanguage());
  return config;
});

http.interceptors.response.use(undefined, async (error: unknown) => {
  if (axios.isAxiosError(error) && error.response?.status === 401) {
    const config = error.config as RetriableRequestConfig | undefined;
    const sentToken = config?.headers.get('Authorization')?.toString().replace(/^Bearer /, '');

    if (config && !config._retried && tokenManager.hasRefreshToken()) {
      config._retried = true;
      try {
        const token = await tokenManager.refresh(sentToken);
        config.headers.set('Authorization', `Bearer ${token}`);
        return http.request(config);
      } catch {
        // fall through: the session is over
      }
    }

    if (sentToken) {
      tokenManager.expireSession();
    }
  }

  throw toApiError(error);
});

/** Unwraps the response body. */
export const api = {
  get: async <T>(url: string, params?: object) => (await http.get<T>(url, { params })).data,
  post: async <T>(url: string, body?: unknown, headers?: Record<string, string>) =>
    (await http.post<T>(url, body, { headers })).data,
  put: async <T>(url: string, body?: unknown) => (await http.put<T>(url, body)).data,
  delete: async <T = void>(url: string) => (await http.delete<T>(url)).data,
  upload: async <T>(url: string, form: FormData) => (await http.post<T>(url, form)).data,
};

export const SQUAD_FORGE = '/api/squad-forge';
