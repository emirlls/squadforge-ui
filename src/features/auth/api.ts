import { SQUAD_FORGE, api } from '@/shared/api/http';
import { env } from '@/shared/config/env';
import { captchaHeaders } from './model/captcha';
import type {
  ApplicationConfiguration,
  ApplicationLocalization,
  ChangePasswordInput,
  ConfirmEmailInput,
  PasswordResetToken,
  Profile,
  ProfilePhoto,
  RegisterInput,
  ResetPasswordInput,
  SendEmailConfirmationInput,
  SendPasswordResetCodeInput,
  UpdateProfileInput,
} from './types';

export const accountApi = {
  /** Current user and granted permissions (auth.grantedPolicies). */
  getApplicationConfiguration: () =>
    api.get<ApplicationConfiguration>('/api/abp/application-configuration', {
      includeLocalizationResources: false,
    }),

  /** Passes the bot check, like the two account mails below: `captchaToken` is a Turnstile token for its action. */
  register: (input: RegisterInput, captchaToken?: string | null) =>
    api.post<{ id: string; userName: string }>(
      '/api/account/register',
      { ...input, appName: env.appName },
      captchaHeaders(captchaToken),
    ),

  getProfile: () => api.get<Profile>('/api/account/my-profile'),

  updateProfile: (input: UpdateProfileInput) => api.put<Profile>('/api/account/my-profile', input),

  changePassword: (input: ChangePasswordInput) =>
    api.post<void>('/api/account/my-profile/change-password', input),

  /** Emails a reset link built from the app's reset URL. The answer is the same whether or not the email exists. */
  sendPasswordResetCode: (input: SendPasswordResetCodeInput, captchaToken?: string | null) =>
    api.post<void>(
      '/api/account/send-password-reset-code',
      { ...input, appName: env.appName },
      captchaHeaders(captchaToken),
    ),

  verifyPasswordResetToken: (input: PasswordResetToken) =>
    api.post<boolean>('/api/account/verify-password-reset-token', input),

  resetPassword: (input: ResetPasswordInput) => api.post<void>('/api/account/reset-password', input),

  /** Emails a confirmation link. Unknown, already confirmed and rate-limited accounts get the same answer. */
  sendEmailConfirmation: (input: SendEmailConfirmationInput, captchaToken?: string | null) =>
    api.post<void>('/api/account/send-email-confirmation', input, captchaHeaders(captchaToken)),

  /** Also succeeds when the address is already confirmed; an invalid or expired link answers 410. */
  confirmEmail: (input: ConfirmEmailInput) => api.post<void>('/api/account/confirm-email', input),

  /** Server-side localization texts (e.g. permission display names) for a culture. */
  getLocalization: (cultureName: string) =>
    api.get<ApplicationLocalization>('/api/abp/application-localization', { cultureName, onlyDynamics: false }),
};

const profilePhoto = `${SQUAD_FORGE}/profile/photo`;

/** The user's own photo (SquadForge.ProfilePhotos.*). Uploads answer 409 while the admin switch is off. */
export const profilePhotoApi = {
  get: () => api.get<ProfilePhoto>(profilePhoto),
  upload: (file: File) => {
    const form = new FormData();
    form.append('file', file, file.name);
    return api.upload<ProfilePhoto>(profilePhoto, form);
  },
  delete: () => api.delete(profilePhoto),
};
