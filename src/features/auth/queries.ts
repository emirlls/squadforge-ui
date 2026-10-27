import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { playerCardKeys } from '@/features/playerCards/queries';
import { teamKeys } from '@/features/teams/queries';
import { selectIsAuthenticated, useSessionStore } from '@/shared/auth/sessionStore';
import { tokenManager } from '@/shared/auth/tokenManager';
import type { PermissionName } from '@/shared/domain/permissions';
import { accountApi, profilePhotoApi } from './api';
import { captchaSiteKey, type GetCaptchaToken } from './model/captcha';
import type {
  ApplicationConfiguration,
  ChangePasswordInput,
  ConfirmEmailInput,
  PasswordResetToken,
  Profile,
  RegisterInput,
  ResetPasswordInput,
  SendEmailConfirmationInput,
  SendPasswordResetCodeInput,
  UpdateProfileInput,
} from './types';

export const authKeys = {
  applicationConfiguration: (scope: 'user' | 'anonymous') => ['application-configuration', scope] as const,
  profile: () => ['account', 'profile'] as const,
  profilePhoto: () => ['account', 'profile-photo'] as const,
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

/** Public Cloudflare Turnstile site key, or null while the bot check is off. */
export const useCaptchaSiteKey = () => captchaSiteKey(useApplicationConfiguration().data);

export const useCurrentUser = () => {
  const { data } = useApplicationConfiguration();
  return data?.currentUser.isAuthenticated ? data.currentUser : null;
};

/** "Name Surname", or the user name when neither is set. */
export const useCurrentUserName = () => {
  const user = useCurrentUser();
  return [user?.name, user?.surName].filter(Boolean).join(' ') || user?.userName || '';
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

/**
 * Creates the account and mails its confirmation link. Signing in has to wait for the confirmation, so no
 * session is started here. Both requests pass the bot check, each with a token solved for its own action.
 */
export const useRegister = ({
  getRegisterToken,
  getConfirmationToken,
}: {
  getRegisterToken: GetCaptchaToken;
  getConfirmationToken: GetCaptchaToken;
}) => {
  const { t } = useTranslation();
  return useMutation({
    mutationFn: async ({ returnUrl, ...input }: RegisterInput & { returnUrl?: string }) => {
      await accountApi.register(input, await getRegisterToken());
      // The account exists from here on: a failed mail must not look like a failed sign-up (the user can resend).
      const mailSent = await getConfirmationToken()
        .then((captchaToken) =>
          accountApi.sendEmailConfirmation({ userNameOrEmail: input.emailAddress, returnUrl }, captchaToken),
        )
        .then(
          () => true,
          () => false,
        );
      return { mailSent };
    },
    onSuccess: ({ mailSent }) => {
      if (!mailSent) toast.error(t('auth.confirmationMailFailed'));
    },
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
      const previous = queryClient.getQueryData<Profile>(authKeys.profile());
      queryClient.setQueryData(authKeys.profile(), profile);
      void queryClient.invalidateQueries({ queryKey: ['application-configuration'] });
      // A new address is unconfirmed and gets a link; this session lasts, but the next sign-in needs the link.
      if (previous && previous.email.toLowerCase() !== profile.email.toLowerCase()) {
        toast.info(t('profile.emailChangedTitle'), {
          description: t('profile.emailChangedText', { email: profile.email }),
          duration: 12_000,
        });
      }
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

export const useProfilePhoto = () => useQuery({ queryKey: authKeys.profilePhoto(), queryFn: profilePhotoApi.get });

/** The photo also shows on the user's squad cards and own player card, so those are reloaded with it. */
const useProfilePhotoRefresh = () => {
  const queryClient = useQueryClient();
  return () => {
    void queryClient.invalidateQueries({ queryKey: authKeys.profilePhoto() });
    void queryClient.invalidateQueries({ queryKey: teamKeys.details() });
    void queryClient.invalidateQueries({ queryKey: playerCardKeys.mine() });
  };
};

/** Expects the already cropped and downscaled image (see ProfilePhotoCard). */
export const useUploadProfilePhoto = () => {
  const refresh = useProfilePhotoRefresh();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: (file: File) => profilePhotoApi.upload(file),
    onSuccess: refresh,
    meta: { successMessage: t('profile.photo.uploaded') },
  });
};

export const useDeleteProfilePhoto = () => {
  const refresh = useProfilePhotoRefresh();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: () => profilePhotoApi.delete(),
    onSuccess: refresh,
    meta: { successMessage: t('profile.photo.removed') },
  });
};

export const useSendPasswordResetCode = (getCaptchaToken: GetCaptchaToken) =>
  useMutation({
    mutationFn: async (input: SendPasswordResetCodeInput) =>
      accountApi.sendPasswordResetCode(input, await getCaptchaToken()),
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

/** The answer never tells whether the account exists or still needs confirming, so the toast stays neutral. */
export const useSendEmailConfirmation = (getCaptchaToken: GetCaptchaToken) => {
  const { t } = useTranslation();
  return useMutation({
    mutationFn: async (input: SendEmailConfirmationInput) =>
      accountApi.sendEmailConfirmation(input, await getCaptchaToken()),
    meta: { successMessage: t('auth.confirmationResent') },
  });
};

export const useConfirmEmail = () =>
  useMutation({
    mutationFn: (input: ConfirmEmailInput) => accountApi.confirmEmail(input),
    meta: { silentError: true },
  });
