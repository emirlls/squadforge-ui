import type { TFunction } from 'i18next';
import type { PlayerPosition } from '@/shared/domain/enums';
import type { BoardApplyInput, OwnBoardApplication } from '../types';

/** BoardConstants */
export const MIN_AGE = 12;
export const MAX_AGE = 80;
export const MESSAGE_MAX_LENGTH = 500;
export const PHONE_MAX_LENGTH = 32;
/** BoardConstants.ContactPhonePattern: digits with the usual separators, e.g. "+90 (532) 123-4567". */
const PHONE_PATTERN = /^\+?[0-9 ()-]{7,32}$/;

/** Raw form values (inputs are strings) of an application. */
export interface ApplyFormState {
  age: string;
  /** PlayerPosition value, '' for none. */
  position: string;
  message: string;
  contactPhone: string;
  sharesPlayerCard: boolean;
}

export type ApplyFormErrors = Partial<Record<keyof ApplyFormState, string>>;

/**
 * An existing application opens as it was sent; a new one starts with the account's phone number (the user may
 * clear it) and the player card shared.
 */
export const applyFormFrom = (
  application: OwnBoardApplication | null,
  profilePhone: string | null | undefined,
): ApplyFormState =>
  application
    ? {
        age: application.age?.toString() ?? '',
        position: application.position?.toString() ?? '',
        message: application.message ?? '',
        contactPhone: application.contactPhone ?? '',
        sharesPlayerCard: application.sharesPlayerCard,
      }
    : {
        age: '',
        position: '',
        message: '',
        contactPhone: profilePhone?.trim() ?? '',
        sharesPlayerCard: true,
      };

/** Mirrors BoardApplyDtoValidator so mistakes show before sending. */
export const validateApplyForm = (state: ApplyFormState, t: TFunction): ApplyFormErrors => {
  const errors: ApplyFormErrors = {};
  const age = state.age.trim();
  if (age && !(/^\d+$/.test(age) && Number(age) >= MIN_AGE && Number(age) <= MAX_AGE))
    errors.age = t('validation.range', { min: MIN_AGE, max: MAX_AGE });
  if (state.message.trim().length > MESSAGE_MAX_LENGTH)
    errors.message = t('validation.maxLength', { count: MESSAGE_MAX_LENGTH });
  const phone = state.contactPhone.trim();
  if (phone.length > PHONE_MAX_LENGTH)
    errors.contactPhone = t('validation.maxLength', { count: PHONE_MAX_LENGTH });
  else if (phone && !PHONE_PATTERN.test(phone)) errors.contactPhone = t('validation.phone');
  return errors;
};

/** Empty fields are sent as null and the texts trimmed. */
export const toApplyInput = (state: ApplyFormState): BoardApplyInput => ({
  age: state.age.trim() ? Number(state.age.trim()) : null,
  position: state.position ? (Number(state.position) as PlayerPosition) : null,
  message: state.message.trim() || null,
  contactPhone: state.contactPhone.trim() || null,
  sharesPlayerCard: state.sharesPlayerCard,
});
