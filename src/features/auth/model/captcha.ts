import type { ApplicationConfiguration } from '../types';

/** Turnstile actions the API checks (CaptchaConstants.Actions): a token solved for one request is refused by another. */
export type CaptchaAction = 'register' | 'email-confirmation' | 'password-reset';

/** Token for the next protected request, or null while the bot check is off. */
export type GetCaptchaToken = () => Promise<string | null>;

/** Client-visible ABP setting holding the public Turnstile site key; empty while the check is off (local development). */
const SITE_KEY_SETTING = 'SquadForge.Captcha.TurnstileSiteKey';

/** Request header the API reads the token from. */
const TOKEN_HEADER = 'X-Captcha-Token';

export const captchaSiteKey = (configuration: ApplicationConfiguration | undefined) =>
  configuration?.setting?.values[SITE_KEY_SETTING]?.trim() || null;

/** No header at all while the check is off. */
export const captchaHeaders = (token: string | null | undefined) => (token ? { [TOKEN_HEADER]: token } : undefined);
