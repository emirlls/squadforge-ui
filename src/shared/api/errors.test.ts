import { AxiosError, AxiosHeaders, type AxiosResponse } from 'axios';
import { describe, expect, it } from 'vitest';
import { ApiError, toApiError } from './errors';

const axiosError = (status: number, data: unknown) => {
  const config = { headers: new AxiosHeaders() };
  const response = { status, data, statusText: '', headers: {}, config } as AxiosResponse;
  return new AxiosError('Request failed', 'ERR_BAD_RESPONSE', config, null, response);
};

describe('toApiError', () => {
  it('reads ABP business errors (code + localized message)', () => {
    const error = toApiError(
      axiosError(409, { error: { code: 'SquadForge:Team:006', message: 'Bu forma numarası alınmış.' } }),
    );
    expect(error).toBeInstanceOf(ApiError);
    expect(error.status).toBe(409);
    expect(error.code).toBe('SquadForge:Team:006');
    expect(error.message).toBe('Bu forma numarası alınmış.');
  });

  it('prefers field messages over the generic validation message and maps them to fields', () => {
    const error = toApiError(
      axiosError(400, {
        error: {
          message: 'Your request is not valid!',
          validationErrors: [{ message: 'Name is required.', members: ['Name'] }],
        },
      }),
    );
    expect(error.message).toBe('Name is required.');
    expect(error.fieldErrors()).toEqual({ name: 'Name is required.' });
  });

  it('reads OpenIddict token errors', () => {
    const error = toApiError(axiosError(400, { error: 'invalid_grant', error_description: 'Invalid username or password!' }));
    expect(error.kind).toBe('oauth');
    expect(error.code).toBe('invalid_grant');
    expect(error.message).toBe('Invalid username or password!');
  });

  it('keeps extra OpenIddict error parameters in the raw body', () => {
    const body = { error: 'invalid_grant', error_description: 'RequiresConfirmUser', email: 'player@example.com' };
    expect(toApiError(axiosError(400, body)).data).toEqual(body);
  });

  it('marks requests without a response as network errors', () => {
    const error = toApiError(new AxiosError('Network Error', 'ERR_NETWORK'));
    expect(error.kind).toBe('network');
    expect(error.status).toBeNull();
  });
});
