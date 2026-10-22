import axios from 'axios';
import i18n from '@/shared/i18n';

export interface AbpValidationError {
  message: string;
  members: string[];
}

/** ABP's error envelope: { error: { code, message, details, validationErrors } }. */
interface AbpErrorEnvelope {
  error?: {
    code?: string | null;
    message?: string | null;
    details?: string | null;
    validationErrors?: AbpValidationError[] | null;
  };
}

/** OpenIddict error response from /connect/token. */
interface OAuthErrorBody {
  error: string;
  error_description?: string;
}

export type ApiErrorKind = 'http' | 'oauth' | 'network' | 'unknown';

export class ApiError extends Error {
  readonly status: number | null;
  readonly code: string | null;
  readonly details: string | null;
  readonly validationErrors: AbpValidationError[];
  readonly kind: ApiErrorKind;
  /** Raw response body, for fields beyond the common ones (e.g. extra OpenIddict error parameters). */
  readonly data: unknown;

  constructor(options: {
    message: string;
    kind: ApiErrorKind;
    status?: number | null;
    code?: string | null;
    details?: string | null;
    validationErrors?: AbpValidationError[];
    data?: unknown;
  }) {
    super(options.message);
    this.name = 'ApiError';
    this.kind = options.kind;
    this.status = options.status ?? null;
    this.code = options.code ?? null;
    this.details = options.details ?? null;
    this.validationErrors = options.validationErrors ?? [];
    this.data = options.data ?? null;
  }

  get isUnauthorized() {
    return this.status === 401;
  }

  get isForbidden() {
    return this.status === 403;
  }

  get isNotFound() {
    return this.status === 404;
  }

  /** Field name (camelCase, as sent) -> message, for mapping server validation onto form fields. */
  fieldErrors(): Record<string, string> {
    const result: Record<string, string> = {};
    for (const error of this.validationErrors) {
      for (const member of error.members ?? []) {
        const key = member.charAt(0).toLowerCase() + member.slice(1);
        result[key] ??= error.message;
      }
    }
    return result;
  }
}

const isOAuthError = (data: unknown): data is OAuthErrorBody =>
  typeof data === 'object' && data !== null && typeof (data as OAuthErrorBody).error === 'string';

const isAbpError = (data: unknown): data is Required<AbpErrorEnvelope> =>
  typeof data === 'object' && data !== null && typeof (data as AbpErrorEnvelope).error === 'object';

const statusMessage = (status: number) => {
  if (status === 401) return i18n.t('errors.unauthorized');
  if (status === 403) return i18n.t('errors.forbidden');
  if (status === 404) return i18n.t('errors.notFound');
  if (status === 400) return i18n.t('errors.validation');
  if (status >= 500) return i18n.t('errors.server');
  return i18n.t('errors.generic');
};

export const toApiError = (error: unknown): ApiError => {
  if (error instanceof ApiError) return error;

  if (axios.isAxiosError(error)) {
    const response = error.response;
    if (!response) {
      return new ApiError({ message: i18n.t('errors.network'), kind: 'network' });
    }

    const { status, data } = response;
    if (isAbpError(data)) {
      const body = data.error;
      const validationErrors = body.validationErrors ?? [];
      // ABP's top-level message for validation failures is generic; the per-field messages say what is wrong.
      const message = validationErrors.length
        ? validationErrors.map((e) => e.message).join(' ')
        : body.message || statusMessage(status);
      return new ApiError({
        message,
        kind: 'http',
        status,
        code: body.code ?? null,
        details: body.details ?? null,
        validationErrors,
        data,
      });
    }

    if (isOAuthError(data)) {
      return new ApiError({
        message: data.error_description || statusMessage(status),
        kind: 'oauth',
        status,
        code: data.error,
        data,
      });
    }

    return new ApiError({ message: statusMessage(status), kind: 'http', status });
  }

  return new ApiError({
    message: error instanceof Error && error.message ? error.message : i18n.t('errors.generic'),
    kind: 'unknown',
  });
};

export const getErrorMessage = (error: unknown) => toApiError(error).message;
