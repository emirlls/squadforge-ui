import { api } from '@/shared/api/http';
import { env } from '@/shared/config/env';
import type {
  ApplicationConfiguration,
  ApplicationLocalization,
  ChangePasswordInput,
  Profile,
  RegisterInput,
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

  /** Server-side localization texts (e.g. permission display names) for a culture. */
  getLocalization: (cultureName: string) =>
    api.get<ApplicationLocalization>('/api/abp/application-localization', { cultureName, onlyDynamics: false }),
};
