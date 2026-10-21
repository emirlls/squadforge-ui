import { ApiError } from '@/shared/api/errors';
import { oauthClient, type TokenResponse } from './oauthClient';
import { useSessionStore, type Session } from './sessionStore';

/** Refresh this long before the access token expires, so requests never race the expiry. */
const EXPIRY_SKEW_MS = 60_000;
const REFRESH_LOCK = 'squadforge.token-refresh';

const toSession = (response: TokenResponse, previous?: Session | null): Session => ({
  accessToken: response.access_token,
  // OpenIddict rotates refresh tokens; keep the old one only if the server did not issue a new one.
  refreshToken: response.refresh_token ?? previous?.refreshToken ?? null,
  expiresAt: Date.now() + response.expires_in * 1000,
});

const getSession = () => useSessionStore.getState().session;

const isFresh = (session: Session) => session.expiresAt - Date.now() > EXPIRY_SKEW_MS;

/** Serializes refreshes across tabs (Web Locks), so a rotated refresh token is never redeemed twice. */
const withRefreshLock = <T>(work: () => Promise<T>): Promise<T> =>
  typeof navigator !== 'undefined' && navigator.locks
    ? navigator.locks.request(REFRESH_LOCK, work)
    : work();

let refreshInFlight: Promise<string> | null = null;

const isRejectedGrant = (error: unknown) =>
  error instanceof ApiError && error.kind === 'oauth' && (error.status === 400 || error.status === 401);

export const tokenManager = {
  async signIn(userName: string, password: string) {
    const response = await oauthClient.passwordGrant(userName, password);
    useSessionStore.getState().start(toSession(response));
  },

  hasRefreshToken: () => !!getSession()?.refreshToken,

  /** Access token for the next request, refreshed first when it is about to expire. */
  async getValidAccessToken(): Promise<string | null> {
    const session = getSession();
    if (!session) return null;
    if (isFresh(session) || !session.refreshToken) return session.accessToken;

    try {
      return await tokenManager.refresh(session.accessToken);
    } catch {
      return getSession()?.accessToken ?? null;
    }
  },

  /**
   * Exchanges the refresh token for a new access token. Concurrent callers share one request. When another tab
   * already refreshed (the stored token differs from the stale one), its token is reused.
   */
  refresh(staleAccessToken?: string): Promise<string> {
    refreshInFlight ??= withRefreshLock(async () => {
      await useSessionStore.persist.rehydrate();
      const current = getSession();
      if (!current?.refreshToken) {
        throw new ApiError({ message: 'No refresh token', kind: 'oauth', status: 401 });
      }
      if (staleAccessToken && current.accessToken !== staleAccessToken && isFresh(current)) {
        return current.accessToken;
      }

      try {
        const response = await oauthClient.refreshGrant(current.refreshToken);
        const next = toSession(response, current);
        useSessionStore.getState().update(next);
        return next.accessToken;
      } catch (error) {
        if (isRejectedGrant(error)) {
          useSessionStore.getState().end('expired');
        }
        throw error;
      }
    }).finally(() => {
      refreshInFlight = null;
    });

    return refreshInFlight;
  },

  /** Ends the session locally first (instant UI), then revokes the tokens on the server. */
  async signOut() {
    const session = getSession();
    useSessionStore.getState().end('logout');
    if (!session) return;

    await Promise.allSettled([
      session.refreshToken ? oauthClient.revoke(session.refreshToken, 'refresh_token') : Promise.resolve(),
      oauthClient.revoke(session.accessToken, 'access_token'),
    ]);
  },

  /** The API rejected the token and it could not be refreshed. */
  expireSession() {
    if (getSession()) {
      useSessionStore.getState().end('expired');
    }
  },
};
