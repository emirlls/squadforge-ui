import type { ApiError } from '@/shared/api/errors';

/** Why /connect/token refused a password sign-in, as far as the login page tells the reasons apart. */
export type LoginFailure =
  | { kind: 'invalidCredentials' }
  /** Right password, but the address is not confirmed yet; email is the account's address when the API sends it. */
  | { kind: 'emailNotConfirmed'; email: string | null }
  | { kind: 'other' };

/** Error code of an invalid, expired or unknown email confirmation link (HTTP 410). */
export const INVALID_CONFIRMATION_LINK = 'SquadForge:Account:001';

const stringField = (data: unknown, name: string) => {
  const value = typeof data === 'object' && data !== null ? (data as Record<string, unknown>)[name] : undefined;
  return typeof value === 'string' && value ? value : null;
};

/**
 * OpenIddict answers every refused sign-in with invalid_grant; only the description (not localized by the API)
 * tells the reasons apart. An unconfirmed account comes as "RequiresConfirmUser" with the userId / email of the
 * account; other ABP versions say "...needs to confirm your email/phone number" instead.
 */
export const classifyLoginError = (error: ApiError): LoginFailure => {
  if (error.kind !== 'oauth' || error.code !== 'invalid_grant') return { kind: 'other' };
  if (error.message === 'RequiresConfirmUser' || /confirm your email/i.test(error.message)) {
    return { kind: 'emailNotConfirmed', email: stringField(error.data, 'email') };
  }
  if (/invalid user ?name or password/i.test(error.message)) return { kind: 'invalidCredentials' };
  return { kind: 'other' };
};

/** The confirmation link cannot work: retrying is pointless, a new link has to be requested. */
export const isConfirmationLinkRejected = (error: ApiError) =>
  error.status === 410 && error.code === INVALID_CONFIRMATION_LINK;
