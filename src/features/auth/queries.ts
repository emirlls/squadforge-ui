import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { selectIsAuthenticated, useSessionStore } from '@/shared/auth/sessionStore';
import { tokenManager } from '@/shared/auth/tokenManager';
import type { PermissionName } from '@/shared/domain/permissions';
import { accountApi } from './api';
import type {
  ApplicationConfiguration,
  ChangePasswordInput,
  PasswordResetToken,
  RegisterInput,
  ResetPasswordInput,
  SendPasswordResetCodeInput,
  UpdateProfileInput,
} from './types';

export const authKeys = {
  applicationConfiguration: (scope: 'user' | 'anonymous') => ['application-configuration', scope] as const,
  profile: () => ['account', 'profile'] as const,
  passwordResetToken: (token: PasswordResetToken) =>
    ['account', 'password-reset-token', token.userId, token.resetToken] as const,
};

export const useIsAuthenticated = () => useSessionStore(selectIsAuthenticated);

export const applicationConfigurationQuery = (authenticated: boolean) => ({
  queryKey: authKeys.applicationConfiguration(authenticated ? 'user' : 'anonymous'),
  queryFn: accountApi.getApplicationConfiguration,
  staleTime: 5 * 60_000,
});

export const useApplicationConfiguration = () => {
  const authenticated = useIsAuthenticated();
  return useQuery(applicationConfigurationQuery(authenticated));
};

export const useCurrentUser = () => {
  const { data } = useApplicationConfiguration();
  return data?.currentUser.isAuthenticated ? data.currentUser : null;
};

/** Permission checks against auth.grantedPolicies from the application configuration. */
export const usePermissions = () => {
  const { data } = useApplicationConfiguration();
  const granted = data?.auth.grantedPolicies;

  const has = useCallback((permission: PermissionName) => !!granted?.[permission], [granted]);

  return useMemo(
    () => ({
      granted: granted ?? {},
      has,
      hasAll: (...permissions: PermissionName[]) => permissions.every(has),
      hasAny: (...permissions: PermissionName[]) => permissions.some(has),
    }),
    [granted, has],
  );
};

export const usePermission = (permission: PermissionName) => usePermissions().has(permission);

const displayName = (configuration: ApplicationConfiguration) =>
  configuration.currentUser.name || configuration.currentUser.userName || '';

/**
 * Signs in, then loads the user's permissions before protected pages render. The guest guard redirects as soon
 * as the session exists, so feedback lives here (hook-level callbacks survive the page unmounting).
 */
export const useLogin = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: async ({ userName, password }: { userName: string; password: string }) => {
      await tokenManager.signIn(userName, password);
      queryClient.removeQueries();
      return queryClient.fetchQuery(applicationConfigurationQuery(true));
    },
    onSuccess: (configuration) => toast.success(t('auth.welcome', { name: displayName(configuration) })),
    meta: { silentError: true },
  });
};

export const useRegister = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: async (input: RegisterInput) => {
      await accountApi.register(input);
      await tokenManager.signIn(input.userName, input.password);
      queryClient.removeQueries();
      return queryClient.fetchQuery(applicationConfigurationQuery(true));
    },
    onSuccess: (configuration) =>
      toast.success(t('auth.accountCreated'), { description: t('auth.welcome', { name: displayName(configuration) }) }),
    meta: { silentError: true },
  });
};

export const useLogout = () => {
  const queryClient = useQueryClient();
  return useCallback(async () => {
    await tokenManager.signOut();
    queryClient.clear();
  }, [queryClient]);
};

export const useProfile = () => useQuery({ queryKey: authKeys.profile(), queryFn: accountApi.getProfile });

/** Texts of the API's SquadForge localization resource in the current language. */
export const useServerTexts = () => {
  const { i18n } = useTranslation();
  const culture = i18n.resolvedLanguage ?? 'tr';
  return useQuery({
    queryKey: ['application-localization', culture],
    queryFn: () => accountApi.getLocalization(culture),
    select: (data) => data.resources.SquadForge?.texts ?? {},
    staleTime: Infinity,
  });
};

export const useUpdateProfile = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: (input: UpdateProfileInput) => accountApi.updateProfile(input),
    onSuccess: (profile) => {
      queryClient.setQueryData(authKeys.profile(), profile);
      void queryClient.invalidateQueries({ queryKey: ['application-configuration'] });
    },
    meta: { successMessage: t('profile.updated') },
  });
};

export const useChangePassword = () => {
  const { t } = useTranslation();
  return useMutation({
    mutationFn: (input: ChangePasswordInput) => accountApi.changePassword(input),
    meta: { successMessage: t('profile.passwordChanged') },
  });
};

export const useSendPasswordResetCode = () =>
  useMutation({
    mutationFn: (input: SendPasswordResetCodeInput) => accountApi.sendPasswordResetCode(input),
    meta: { silentError: true },
  });

/** Checks the emailed link once per visit; a used or expired token answers false. */
export const usePasswordResetTokenCheck = (token: PasswordResetToken | null) =>
  useQuery({
    queryKey: authKeys.passwordResetToken(token ?? { userId: '', resetToken: '' }),
    queryFn: () => accountApi.verifyPasswordResetToken(token!),
    enabled: !!token,
    staleTime: Infinity,
    gcTime: 0,
  });

export const useResetPassword = () => {
  const { t } = useTranslation();
  return useMutation({
    mutationFn: (input: ResetPasswordInput) => accountApi.resetPassword(input),
    meta: { successMessage: t('auth.passwordResetDone'), silentError: true },
  });
};
