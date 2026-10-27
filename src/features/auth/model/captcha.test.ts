import { describe, expect, it } from 'vitest';
import type { ApplicationConfiguration } from '../types';
import { captchaHeaders, captchaSiteKey } from './captcha';

const configuration = (values?: Record<string, string | null>) =>
  ({
    currentUser: { isAuthenticated: false },
    auth: { grantedPolicies: {} },
    setting: values && { values },
  }) as ApplicationConfiguration;

describe('captchaSiteKey', () => {
  it('reads the public site key from the application configuration', () => {
    expect(captchaSiteKey(configuration({ 'SquadForge.Captcha.TurnstileSiteKey': ' 0x4AAAA-site-key ' }))).toBe(
      '0x4AAAA-site-key',
    );
  });

  it('treats a missing or empty key as the check being off', () => {
    expect(captchaSiteKey(undefined)).toBeNull();
    expect(captchaSiteKey(configuration())).toBeNull();
    expect(captchaSiteKey(configuration({}))).toBeNull();
    expect(captchaSiteKey(configuration({ 'SquadForge.Captcha.TurnstileSiteKey': null }))).toBeNull();
    expect(captchaSiteKey(configuration({ 'SquadForge.Captcha.TurnstileSiteKey': '  ' }))).toBeNull();
  });
});

describe('captchaHeaders', () => {
  it('sends the token in the header the API reads', () => {
    expect(captchaHeaders('XXXX.DUMMY.TOKEN.XXXX')).toEqual({ 'X-Captcha-Token': 'XXXX.DUMMY.TOKEN.XXXX' });
  });

  it('sends no header while the check is off', () => {
    expect(captchaHeaders(null)).toBeUndefined();
    expect(captchaHeaders(undefined)).toBeUndefined();
    expect(captchaHeaders('')).toBeUndefined();
  });
});
