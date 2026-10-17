import axios from 'axios';
import { toApiError } from '@/shared/api/errors';
import { env } from '@/shared/config/env';
import { currentLanguage } from '@/shared/i18n';

export interface TokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
  refresh_token?: string;
  scope?: string;
}

/**
 * Talks to the OpenIddict endpoints of the API. Kept separate from the main HTTP client so token requests
 * never go through the auth/refresh interceptors.
 */
const client = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: 20_000,
  headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' },
});

const post = async <T>(url: string, data: Record<string, string>) => {
  try {
    const response = await client.post<T>(url, new URLSearchParams(data), {
      headers: { 'Accept-Language': currentLanguage() },
    });
    return response.data;
  } catch (error) {
    throw toApiError(error);
  }
};

export const oauthClient = {
  passwordGrant: (username: string, password: string) =>
    post<TokenResponse>('/connect/token', {
      grant_type: 'password',
      client_id: env.oauth.clientId,
      scope: env.oauth.scope,
      username,
      password,
    }),

  refreshGrant: (refreshToken: string) =>
    post<TokenResponse>('/connect/token', {
      grant_type: 'refresh_token',
      client_id: env.oauth.clientId,
      refresh_token: refreshToken,
    }),

  revoke: (token: string, tokenTypeHint: 'refresh_token' | 'access_token') =>
    post<unknown>('/connect/revocat', {
      client_id: env.oauth.clientId,
      token,
      token_type_hint: tokenTypeHint,
    }),
};
