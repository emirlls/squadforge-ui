const trimTrailingSlash = (value: string) => value.replace(/\/+$/, '');

export const env = {
  apiBaseUrl: trimTrailingSlash(import.meta.env.VITE_API_BASE_URL || 'http://localhost:44380'),
  oauth: {
    clientId: import.meta.env.VITE_OAUTH_CLIENT_ID || 'SquadForge_App',
    scope: import.meta.env.VITE_OAUTH_SCOPE || 'SquadForge offline_access',
  },
  /** Sent on registration so the account module knows which client created the user. */
  appName: 'SquadForge',
  hubPath: '/signalr-hubs/squad-forge',
} as const;
