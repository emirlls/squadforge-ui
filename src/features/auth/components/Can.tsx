import type { ReactNode } from 'react';
import type { PermissionName } from '@/shared/domain/permissions';
import { usePermissions } from '../queries';

/** Renders children only when the user holds every listed permission (and `when` holds, e.g. a domain role). */
export function Can({
  permission,
  when = true,
  children,
  fallback = null,
}: {
  permission: PermissionName | PermissionName[];
  when?: boolean;
  children: ReactNode;
  fallback?: ReactNode;
}) {
  const { hasAll } = usePermissions();
  const required = Array.isArray(permission) ? permission : [permission];
  return <>{when && hasAll(...required) ? children : fallback}</>;
}
