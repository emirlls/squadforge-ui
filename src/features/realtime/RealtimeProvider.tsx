import type { HubConnection } from '@microsoft/signalr';
import { useQueryClient } from '@tanstack/react-query';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { toast } from 'sonner';
import { useCurrentUser, useIsAuthenticated } from '@/features/auth/queries';
import { paths } from '@/shared/config/paths';
import { createHubConnection } from './connection';
import { HubMethods, type HubEventName, type HubEvents, type RealtimeStatus } from './events';
import { realtimeHandlers, type RealtimeContext as HandlerContext, type RealtimeNotice } from './handlers';

interface RealtimeContextValue {
  status: RealtimeStatus;
  /** Subscribe this connection to a team the user just joined (the hub adds existing teams on connect). */
  joinTeam: (teamId: string) => Promise<void>;
  leaveTeam: (teamId: string) => Promise<void>;
}

const RealtimeContext = createContext<RealtimeContextValue>({
  status: 'idle',
  joinTeam: async () => {},
  leaveTeam: async () => {},
});

const INITIAL_RETRY_MS = 10_000;

export function RealtimeProvider({ children }: { children: ReactNode }) {
  const authenticated = useIsAuthenticated();
  const currentUser = useCurrentUser();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const location = useLocation();
  const [status, setStatus] = useState<RealtimeStatus>('idle');
  const connectionRef = useRef<HubConnection | null>(null);

  // Handlers read the latest values through this ref, so the connection is not rebuilt on every render.
  const handlerContext = useRef<HandlerContext | null>(null);
  const pathnameRef = useRef(location.pathname);

  useEffect(() => {
    pathnameRef.current = location.pathname;
  }, [location.pathname]);

  useEffect(() => {
    const notify = ({ message, tone, action }: RealtimeNotice) =>
      toast[tone](message, action ? { action: { label: action.label, onClick: () => navigate(action.to) } } : {});

    handlerContext.current = {
      queryClient,
      currentUserId: currentUser?.id ?? null,
      notify,
      onRemovedFromTeam: (teamId) => {
        if (pathnameRef.current.startsWith(paths.team(teamId))) {
          navigate(paths.teams, { replace: true });
        }
      },
    };
  }, [currentUser?.id, navigate, queryClient]);

  useEffect(() => {
    if (!authenticated) return;

    const connection = createHubConnection();
    connectionRef.current = connection;

    for (const name of Object.keys(realtimeHandlers) as HubEventName[]) {
      connection.on(name, (payload: HubEvents[typeof name]) => {
        const context = handlerContext.current;
        if (context) {
          (realtimeHandlers[name] as (p: typeof payload, c: HandlerContext) => void)(payload, context);
        }
      });
    }

    connection.onreconnecting(() => setStatus('reconnecting'));
    connection.onreconnected(() => {
      setStatus('connected');
      // Events may have been missed while offline.
      void queryClient.invalidateQueries();
    });
    connection.onclose(() => setStatus('disconnected'));

    let disposed = false;
    let retryTimer: ReturnType<typeof setTimeout> | undefined;

    const start = async () => {
      setStatus('connecting');
      try {
        await connection.start();
        if (!disposed) setStatus('connected');
      } catch {
        if (!disposed) {
          setStatus('disconnected');
          retryTimer = setTimeout(start, INITIAL_RETRY_MS);
        }
      }
    };
    void start();

    return () => {
      disposed = true;
      clearTimeout(retryTimer);
      connectionRef.current = null;
      setStatus('idle');
      void connection.stop().catch(() => undefined);
    };
  }, [authenticated, queryClient]);

  const invoke = useCallback(async (method: string, teamId: string) => {
    const connection = connectionRef.current;
    if (connection?.state === 'Connected') {
      await connection.invoke(method, teamId).catch(() => undefined);
    }
  }, []);

  const value = useMemo<RealtimeContextValue>(
    () => ({
      status,
      joinTeam: (teamId) => invoke(HubMethods.joinTeam, teamId),
      leaveTeam: (teamId) => invoke(HubMethods.leaveTeam, teamId),
    }),
    [invoke, status],
  );

  return <RealtimeContext.Provider value={value}>{children}</RealtimeContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export const useRealtime = () => useContext(RealtimeContext);
