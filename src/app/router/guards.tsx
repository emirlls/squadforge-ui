import { useEffect, type ReactNode } from 'react';
import { Navigate, Outlet, useLocation, useSearchParams } from 'react-router';
import { useApplicationConfiguration, useIsAuthenticated, usePermissions } from '@/features/auth/queries';
import { tokenManager } from '@/shared/auth/tokenManager';
import { loginWithReturn, safeReturnUrl } from '@/shared/config/paths';
import type { PermissionName } from '@/shared/domain/permissions';
import { FullScreenLoader } from '@/shared/ui/Spinner';
import { ErrorState } from '@/shared/ui/States';
import { ForbiddenPage } from '../pages/StatusPages';

/** Signed-in area: redirects to login (keeping the target) and waits for the user's permissions. */
export function RequireAuth({ children }: { children?: ReactNode }) {
  const authenticated = useIsAuthenticated();
  const location = useLocation();
  const configuration = useApplicationConfiguration();
  const tokenRejected = configuration.data && !configuration.data.currentUser.isAuthenticated;

  useEffect(() => {
    if (authenticated && tokenRejected) tokenManager.expireSession();
  }, [authenticated, tokenRejected]);

  if (!authenticated) {
    return <Navigate to={loginWithReturn(location.pathname + location.search)} replace />;
  }
  if (configuration.isPending || tokenRejected) return <FullScreenLoader />;
  if (configuration.isError) {
    return (
      <div className="mx-auto max-w-lg p-6 pt-24">
        <ErrorState error={configuration.error} onRetry={() => configuration.refetch()} />
      </div>
    );
  }

  return children ?? <Outlet />;
}

/** Login/register/password reset: signed-in users go straight to where they were heading. */
export function GuestOnly() {
  const authenticated = useIsAuthenticated();
  const [params] = useSearchParams();
  if (authenticated) return <Navigate to={safeReturnUrl(params.get('returnUrl'))} replace />;
  return <Outlet />;
}

/** Mirrors the API's [Authorize(permission)]: shows 403 instead of a page that would only fail. */
export function RequirePermission({
  permission,
  children,
}: {
  permission: PermissionName | PermissionName[];
  children?: ReactNode;
}) {
  const { hasAll } = usePermissions();
  const required = Array.isArray(permission) ? permission : [permission];
  if (!hasAll(...required)) return <ForbiddenPage />;
  return children ?? <Outlet />;
}
