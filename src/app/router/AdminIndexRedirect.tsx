import { Navigate } from 'react-router';
import { usePermissions } from '@/features/auth/queries';
import { paths } from '@/shared/config/paths';
import { FeatureSettingPermissions, IdentityPermissions, TeamPermissions } from '@/shared/domain/permissions';
import { ForbiddenPage } from '../pages/StatusPages';

/** /admin opens the first administration page the user may see. */
export function AdminIndexRedirect() {
  const { has } = usePermissions();
  if (has(IdentityPermissions.Users.Default)) return <Navigate to={paths.adminUsers} replace />;
  if (has(IdentityPermissions.Roles.Default)) return <Navigate to={paths.adminRoles} replace />;
  if (has(TeamPermissions.ViewAll)) return <Navigate to={paths.adminTeams} replace />;
  if (has(FeatureSettingPermissions.Default)) return <Navigate to={paths.adminSettings} replace />;
  return <ForbiddenPage />;
}
