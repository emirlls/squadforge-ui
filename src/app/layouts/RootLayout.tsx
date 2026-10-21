import { Outlet, ScrollRestoration } from 'react-router';
import { RealtimeProvider } from '@/features/realtime/RealtimeProvider';

/** Everything below the router: the live connection follows the session wherever the user is. */
export function RootLayout() {
  return (
    <RealtimeProvider>
      <Outlet />
      <ScrollRestoration />
    </RealtimeProvider>
  );
}
