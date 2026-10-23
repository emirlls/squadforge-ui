import { SQUAD_FORGE, api } from '@/shared/api/http';
import type { ListResult, PagedResult } from '@/shared/api/types';
import type {
  FeatureSettings,
  IdentityListInput,
  IdentityRole,
  IdentityRoleInput,
  IdentityRoleUpdateInput,
  IdentityUser,
  IdentityUserCreateInput,
  IdentityUserUpdateInput,
  PermissionList,
  PermissionProviderName,
  PermissionUpdate,
} from './types';

const users = '/api/identity/users';
const roles = '/api/identity/roles';
const permissions = '/api/permission-management/permissions';
const featureSettings = `${SQUAD_FORGE}/admin/feature-settings`;

/** ABP Identity module (AbpIdentity.Users.*). */
export const userApi = {
  list: (input: IdentityListInput) => api.get<PagedResult<IdentityUser>>(users, input),
  get: (id: string) => api.get<IdentityUser>(`${users}/${id}`),
  create: (input: IdentityUserCreateInput) => api.post<IdentityUser>(users, input),
  update: (id: string, input: IdentityUserUpdateInput) => api.put<IdentityUser>(`${users}/${id}`, input),
  delete: (id: string) => api.delete(`${users}/${id}`),
  roles: (id: string) => api.get<ListResult<IdentityRole>>(`${users}/${id}/roles`),
  assignableRoles: () => api.get<ListResult<IdentityRole>>(`${users}/assignable-roles`),
};

/** ABP Identity module (AbpIdentity.Roles.*). */
export const roleApi = {
  list: (input: IdentityListInput) => api.get<PagedResult<IdentityRole>>(roles, input),
  all: () => api.get<ListResult<IdentityRole>>(`${roles}/all`),
  create: (input: IdentityRoleInput) => api.post<IdentityRole>(roles, input),
  update: (id: string, input: IdentityRoleUpdateInput) => api.put<IdentityRole>(`${roles}/${id}`, input),
  delete: (id: string) => api.delete(`${roles}/${id}`),
};

/** ABP Permission Management module; guarded by AbpIdentity.{Roles|Users}.ManagePermissions. */
export const permissionApi = {
  get: (providerName: PermissionProviderName, providerKey: string) =>
    api.get<PermissionList>(permissions, { providerName, providerKey }),
  update: (providerName: PermissionProviderName, providerKey: string, changes: PermissionUpdate[]) =>
    api.put<void>(
      `${permissions}?providerName=${providerName}&providerKey=${encodeURIComponent(providerKey)}`,
      { permissions: changes },
    ),
};

/** Platform-wide feature switches (SquadForge.FeatureSettings.*). */
export const featureSettingApi = {
  get: () => api.get<FeatureSettings>(featureSettings),
  update: (input: FeatureSettings) => api.put<FeatureSettings>(featureSettings, input),
};
