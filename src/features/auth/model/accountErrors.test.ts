import { AxiosError, AxiosHeaders, type AxiosResponse } from 'axios';
import { describe, expect, it } from 'vitest';
import { ApiError, toApiError } from '@/shared/api/errors';
import { classifyLoginError, INVALID_CONFIRMATION_LINK, isConfirmationLinkRejected } from './accountErrors';

const axiosError = (status: number, data: unknown) => {
  const config = { headers: new AxiosHeaders() };
  const response = { status, data, statusText: '', headers: {}, config } as AxiosResponse;
  return new AxiosError('Request failed', 'ERR_BAD_RESPONSE', config, null, response);
};

const tokenError = (data: unknown) => toApiError(axiosError(400, data));

describe('classifyLoginError', () => {
  it('recognizes wrong credentials', () => {
    expect(
      classifyLoginError(tokenError({ error: 'invalid_grant', error_description: 'Invalid username or password!' })),
    ).toEqual({ kind: 'invalidCredentials' });
  });

  it('recognizes an unconfirmed account and keeps its address', () => {
    const error = tokenError({
      error: 'invalid_grant',
      error_description: 'RequiresConfirmUser',
      error_uri: 'https://documentation.openiddict.com/errors/ID2024',
      userId: '3a1f0c6d9b2e4f5a8c7d6e5f4a3b2c1d',
      email: 'player@example.com',
    });
    expect(classifyLoginError(error)).toEqual({ kind: 'emailNotConfirmed', email: 'player@example.com' });
  });

  it('falls back to the older "confirm your email" description, without an address', () => {
    const error = tokenError({
      error: 'invalid_grant',
      error_description:
        'You are not allowed to login! Your account is inactive or needs to confirm your email/phone number.',
    });
    expect(classifyLoginError(error)).toEqual({ kind: 'emailNotConfirmed', email: null });
  });

  it('leaves other refusals and non-token errors to the server text', () => {
    expect(
      classifyLoginError(tokenError({ error: 'invalid_grant', error_description: 'The user account has been locked out.' })),
    ).toEqual({ kind: 'other' });
    expect(classifyLoginError(tokenError({ error: 'invalid_client', error_description: 'RequiresConfirmUser' }))).toEqual({
      kind: 'other',
    });
    expect(classifyLoginError(new ApiError({ message: 'offline', kind: 'network' }))).toEqual({ kind: 'other' });
  });
});

describe('isConfirmationLinkRejected', () => {
  it('accepts only the API code for an invalid or expired link', () => {
    const rejected = toApiError(
      axiosError(410, { error: { code: INVALID_CONFIRMATION_LINK, message: 'Bağlantı geçersiz.' } }),
    );
    expect(isConfirmationLinkRejected(rejected)).toBe(true);
  });

  it('keeps other failures retryable', () => {
    expect(isConfirmationLinkRejected(toApiError(axiosError(500, { error: { message: 'Boom' } })))).toBe(false);
    expect(isConfirmationLinkRejected(toApiError(axiosError(410, {})))).toBe(false);
    expect(isConfirmationLinkRejected(new ApiError({ message: 'offline', kind: 'network' }))).toBe(false);
  });
});
