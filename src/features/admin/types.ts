import type { PagedRequest } from '@/shared/api/types';

/** ABP IdentityUserDto. */
export interface IdentityUser {
  id: string;
  userName: string;
  name: string | null;
  surname: string | null;
  email: string;
  emailConfirmed: boolean;
  phoneNumber: string | null;
  isActive: boolean;
  lockoutEnabled: boolean;
  lockoutEnd: string | null;
  accessFailedCount: number;
  concurrencyStamp: string;
  creationTime: string;
  lastModificationTime: string | null;
}

export interface IdentityUserInput {
  userName: string;
  name: string | null;
  surname: string | null;
  email: string;
  phoneNumber: string | null;
  isActive: boolean;
  lockoutEnabled: boolean;
  roleNames: string[];
}

export interface IdentityUserCreateInput extends IdentityUserInput {
  password: string;
}

export interface IdentityUserUpdateInput extends IdentityUserInput {
  /** Empty keeps the current password. */
  password: string | null;
  concurrencyStamp: string;
}

/** ABP IdentityRoleDto. */
export interface IdentityRole {
  id: string;
  name: string;
  /** Assigned to every new user (SquadForge's `player`). */
  isDefault: boolean;
  /** Created by the system; cannot be renamed or deleted. */
  isStatic: boolean;
  isPublic: boolean;
  concurrencyStamp: string;
  creationTime: string;
}

export interface IdentityRoleInput {
  name: string;
  isDefault: boolean;
  isPublic: boolean;
}

export interface IdentityRoleUpdateInput extends IdentityRoleInput {
  concurrencyStamp: string;
}

export interface IdentityListInput extends PagedRequest {
  filter?: string;
  sorting?: string;
}

/** Who a permission is managed for: a role (R, key = role name) or a user (U, key = user id). */
export type PermissionProviderName = 'R' | 'U';

export interface ProviderInfo {
  providerName: string;
  providerKey: string;
}

export interface PermissionGrant {
  name: string;
  displayName: string;
  parentName: string | null;
  isGranted: boolean;
  allowedProviders: string[];
  grantedProviders: ProviderInfo[];
}

export interface PermissionGroup {
  name: string;
  displayName: string;
  permissions: PermissionGrant[];
}

/** ABP GetPermissionListResultDto. */
export interface PermissionList {
  entityDisplayName: string;
  groups: PermissionGroup[];
}

export interface PermissionUpdate {
  name: string;
  isGranted: boolean;
}

/** Platform-wide feature switches (SquadForge FeatureSettingsDto). */
export interface FeatureSettings {
  /** Users may upload a profile photo and the photos show on the squad cards. */
  profilePhotosEnabled: boolean;
}
