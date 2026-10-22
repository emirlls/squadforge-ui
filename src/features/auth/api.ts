import { api } from '@/shared/api/http';
import { env } from '@/shared/config/env';
import type {
  ApplicationConfiguration,
  ApplicationLocalization,
  ChangePasswordInput,
  PasswordResetToken,
  Profile,
  RegisterInput,
  ResetPasswordInput,
  SendPasswordResetCodeInput,
  UpdateProfileInput,
} from './types';

export const accountApi = {
  /** Current user and granted permissions (auth.grantedPolicies). */
  getApplicationConfiguration: () =>
    api.get<ApplicationConfiguration>('/api/abp/application-configuration', {
      includeLocalizationResources: false,
    }),

  register: (input: RegisterInput) =>
    api.post<{ id: string; userName: string }>('/api/account/register', { ...input, appName: env.appName }),

  getProfile: () => api.get<Profile>('/api/account/my-profile'),

  updateProfile: (input: UpdateProfileInput) => api.put<Profile>('/api/account/my-profile', input),

  changePassword: (input: ChangePasswordInput) =>
    api.post<void>('/api/account/my-profile/change-password', input),

  /** Emails a reset link built from the app's reset URL. The answer is the same whether or not the email exists. */
  sendPasswordResetCode: (input: SendPasswordResetCodeInput) =>
    api.post<void>('/api/account/send-password-reset-code', { ...input, appName: env.appName }),

  verifyPasswordResetToken: (input: PasswordResetToken) =>
    api.post<boolean>('/api/account/verify-password-reset-token', input),

  resetPassword: (input: ResetPasswordInput) => api.post<void>('/api/account/reset-password', input),

  /** Server-side localization texts (e.g. permission display names) for a culture. */
  getLocalization: (cultureName: string) =>
    api.get<ApplicationLocalization>('/api/abp/application-localization', { cultureName, onlyDynamics: false }),
};
