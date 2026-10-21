import type { TFunction } from 'i18next';
import { z } from 'zod';

/** ABP Identity's default password policy (length 6, digit, lower, upper, symbol). */
export const passwordSchema = (t: TFunction) =>
  z
    .string()
    .min(6, t('validation.minLength', { count: 6 }))
    .max(128, t('validation.maxLength', { count: 128 }))
    .refine(
      (value) => /[a-z]/.test(value) && /[A-Z]/.test(value) && /\d/.test(value) && /[^a-zA-Z\d]/.test(value),
      t('validation.passwordComplexity'),
    );
