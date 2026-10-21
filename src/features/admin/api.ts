import { api } from '@/shared/api/http';
import type { PagedResult } from '@/shared/api/types';
import type {
  IdentityListInput,
  IdentityRole,
  IdentityRoleInput,
  IdentityRoleUpdateInput,
  IdentityUser,
  IdentityUserCreateInput,
  IdentityUserUpdateInput,
  ListResult,
  PermissionList,
  PermissionProviderName,
  PermissionUpdate,
} from './types';

const users = '/api/identity/users';
const roles = '/api/identity/roles';
const permissions = '/api/permission-management/permissions';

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
