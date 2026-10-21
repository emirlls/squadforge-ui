import { HubConnectionBuilder, HttpTransportType, LogLevel, type HubConnection } from '@microsoft/signalr';
import { tokenManager } from '@/shared/auth/tokenManager';
import { env } from '@/shared/config/env';

/**
 * WebSocket connection to the SquadForge hub. The token goes in the access_token query string for WebSockets
 * (browsers cannot set headers there); every (re)connect asks the token manager, so it is always fresh.
 */
export const createHubConnection = (): HubConnection =>
  new HubConnectionBuilder()
    .withUrl(`${env.apiBaseUrl}${env.hubPath}`, {
      accessTokenFactory: async () => (await tokenManager.getValidAccessToken()) ?? '',
      transport: HttpTransportType.WebSockets | HttpTransportType.ServerSentEvents | HttpTransportType.LongPolling,
      // Bearer auth only; no cookies needed.
      withCredentials: false,
    })
    .withAutomaticReconnect({
      nextRetryDelayInMilliseconds: ({ previousRetryCount }) =>
        Math.min(30_000, [0, 2_000, 5_000, 10_000][previousRetryCount] ?? 15_000 + Math.random() * 5_000),
    })
    .configureLogging(import.meta.env.DEV ? LogLevel.Warning : LogLevel.Error)
    .build();
