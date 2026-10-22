const trimTrailingSlash = (value: string) => value.replace(/\/+$/, '');

/** Only `vite` dev falls back to the local API; production builds must set it (enforced in vite.config.ts). */
const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || (import.meta.env.DEV ? 'http://localhost:44380' : '');

export const env = {
  apiBaseUrl: trimTrailingSlash(apiBaseUrl),
  oauth: {
    clientId: import.meta.env.VITE_OAUTH_CLIENT_ID || 'SquadForge_App',
    scope: import.meta.env.VITE_OAUTH_SCOPE || 'SquadForge offline_access',
  },
  /** Sent on registration and password reset so the account module knows the client (and its reset URL). */
  appName: 'SquadForge',
  hubPath: '/signalr-hubs/squad-forge',
} as const;
