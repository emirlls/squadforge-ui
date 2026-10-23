import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { authKeys } from '@/features/auth/queries';
import { teamKeys } from '@/features/teams/queries';
import { featureSettingApi, permissionApi, roleApi, userApi } from './api';
import type {
  FeatureSettings,
  IdentityListInput,
  IdentityRoleInput,
  IdentityRoleUpdateInput,
  IdentityUserCreateInput,
  IdentityUserUpdateInput,
  PermissionProviderName,
  PermissionUpdate,
} from './types';

export const identityKeys = {
  all: ['identity'] as const,
  users: (input: IdentityListInput) => [...identityKeys.all, 'users', input] as const,
  userRoles: (id: string) => [...identityKeys.all, 'user-roles', id] as const,
  assignableRoles: () => [...identityKeys.all, 'assignable-roles'] as const,
  roles: (input: IdentityListInput) => [...identityKeys.all, 'roles', input] as const,
  permissions: (providerName: PermissionProviderName, providerKey: string, language: string) =>
    ['permissions', providerName, providerKey, language] as const,
};

export const featureSettingKeys = {
  all: ['feature-settings'] as const,
};

export const useUsers = (input: IdentityListInput) =>
  useQuery({ queryKey: identityKeys.users(input), queryFn: () => userApi.list(input), placeholderData: keepPreviousData });

export const useUserRoles = (id: string | undefined) =>
  useQuery({ queryKey: identityKeys.userRoles(id ?? ''), queryFn: () => userApi.roles(id!), enabled: !!id });

export const useAssignableRoles = (enabled = true) =>
  useQuery({ queryKey: identityKeys.assignableRoles(), queryFn: userApi.assignableRoles, enabled });

export const useRoles = (input: IdentityListInput) =>
  useQuery({ queryKey: identityKeys.roles(input), queryFn: () => roleApi.list(input), placeholderData: keepPreviousData });

/** Users and roles are listed in several places (tables, role pickers); refresh them all after a change. */
const useInvalidateIdentity = () => {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: identityKeys.all });
};

export const useCreateUser = () => {
  const invalidate = useInvalidateIdentity();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: (input: IdentityUserCreateInput) => userApi.create(input),
    onSuccess: invalidate,
    meta: { successMessage: t('admin.users.created'), silentError: true },
  });
};

export const useUpdateUser = (id: string) => {
  const invalidate = useInvalidateIdentity();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: (input: IdentityUserUpdateInput) => userApi.update(id, input),
    onSuccess: invalidate,
    meta: { successMessage: t('admin.users.updated'), silentError: true },
  });
};

export const useDeleteUser = () => {
  const invalidate = useInvalidateIdentity();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: (id: string) => userApi.delete(id),
    onSuccess: invalidate,
    meta: { successMessage: t('admin.users.deleted') },
  });
};

export const useCreateRole = () => {
  const invalidate = useInvalidateIdentity();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: (input: IdentityRoleInput) => roleApi.create(input),
    onSuccess: invalidate,
    meta: { successMessage: t('admin.roles.created'), silentError: true },
  });
};

export const useUpdateRole = (id: string) => {
  const invalidate = useInvalidateIdentity();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: (input: IdentityRoleUpdateInput) => roleApi.update(id, input),
    onSuccess: invalidate,
    meta: { successMessage: t('admin.roles.updated'), silentError: true },
  });
};

export const useDeleteRole = () => {
  const invalidate = useInvalidateIdentity();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: (id: string) => roleApi.delete(id),
    onSuccess: invalidate,
    meta: { successMessage: t('admin.roles.deleted') },
  });
};

/** Display names come localized from the API (Accept-Language), so the language is part of the key. */
export const usePermissionList = (providerName: PermissionProviderName, providerKey: string) => {
  const { i18n } = useTranslation();
  return useQuery({
    queryKey: identityKeys.permissions(providerName, providerKey, i18n.resolvedLanguage ?? 'tr'),
    queryFn: () => permissionApi.get(providerName, providerKey),
    staleTime: 0,
  });
};

export const useUpdatePermissions = (providerName: PermissionProviderName, providerKey: string) => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: (changes: PermissionUpdate[]) => permissionApi.update(providerName, providerKey, changes),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['permissions', providerName, providerKey] });
      // The signed-in admin may have changed their own grants.
      void queryClient.invalidateQueries({ queryKey: ['application-configuration'] });
    },
    meta: { successMessage: t('admin.permissions.saved') },
  });
};

export const useFeatureSettings = () => useQuery({ queryKey: featureSettingKeys.all, queryFn: featureSettingApi.get });

/**
 * A switch changes what every user sees, so everything it affects is reloaded: the settings in the application
 * configuration, the profile photo card and the photos on the squad cards. The settings themselves are awaited,
 * so the switch keeps its new position until they arrive.
 */
export const useUpdateFeatureSettings = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: (input: FeatureSettings) => featureSettingApi.update(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['application-configuration'] });
      void queryClient.invalidateQueries({ queryKey: authKeys.profilePhoto() });
      void queryClient.invalidateQueries({ queryKey: teamKeys.all });
      return queryClient.invalidateQueries({ queryKey: featureSettingKeys.all });
    },
    meta: { successMessage: t('admin.settings.saved') },
  });
};
