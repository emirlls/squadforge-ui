/** Subset of ABP's ApplicationConfigurationDto used by the UI. */
export interface CurrentUser {
  isAuthenticated: boolean;
  id: string | null;
  userName: string | null;
  name: string | null;
  surName: string | null;
  email: string | null;
  emailVerified: boolean;
  phoneNumber: string | null;
  roles: string[];
}

export interface ApplicationConfiguration {
  currentUser: CurrentUser;
  auth: { grantedPolicies: Record<string, boolean> };
  localization?: { currentCulture?: { cultureName: string; name: string } };
  setting?: { values: Record<string, string | null> };
}

export interface ApplicationLocalization {
  resources: Record<string, { texts: Record<string, string>; baseResources: string[] }>;
}

export interface RegisterInput {
  userName: string;
  emailAddress: string;
  password: string;
}

/** ABP Account ProfileDto. */
export interface Profile {
  userName: string;
  email: string;
  name: string | null;
  surname: string | null;
  phoneNumber: string | null;
  isExternal: boolean;
  hasPassword: boolean;
  concurrencyStamp: string;
}

export interface UpdateProfileInput {
  userName: string;
  email: string;
  name: string | null;
  surname: string | null;
  phoneNumber: string | null;
  concurrencyStamp: string;
}

export interface ChangePasswordInput {
  currentPassword: string;
  newPassword: string;
}
