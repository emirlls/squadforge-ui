import type { TFunction } from 'i18next';
import type { PositionLine } from '@/shared/domain/enums';
import { fromDateTimeLocalInput } from '@/shared/lib/datetime';
import { startTimeError } from '@/shared/lib/startTime';
import type { BoardListingCreateInput } from '../types';

/** BoardConstants */
export const TITLE_MAX_LENGTH = 128;
export const DESCRIPTION_MAX_LENGTH = 1000;
export const LOCATION_MAX_LENGTH = 128;
export const MIN_PLAYERS_NEEDED = 1;
export const MAX_PLAYERS_NEEDED = 20;
export const MAX_DAYS_AHEAD = 60;
/** A listing without a game time stays on the board this long. */
export const DEFAULT_VALIDITY_DAYS = 14;

/** Raw form values (inputs are strings) of a new listing. */
export interface ListingFormState {
  title: string;
  description: string;
  location: string;
  /** datetime-local value; optional. */
  startsAt: string;
  playersNeeded: number;
  /** PositionLine value, '' for any. */
  wantedLine: string;
}

export type ListingFormErrors = Partial<Record<keyof ListingFormState, string>>;

export const emptyListingForm = (title: string): ListingFormState => ({
  title,
  description: '',
  location: '',
  startsAt: '',
  playersNeeded: MIN_PLAYERS_NEEDED,
  wantedLine: '',
});

/** Mirrors BoardListingCreateDtoValidator and InvalidStartTime so mistakes show before sending. */
export const validateListingForm = (
  state: ListingFormState,
  t: TFunction,
  now: number,
): ListingFormErrors => {
  const errors: ListingFormErrors = {};
  const title = state.title.trim();
  if (!title) errors.title = t('validation.required');
  else if (title.length > TITLE_MAX_LENGTH)
    errors.title = t('validation.maxLength', { count: TITLE_MAX_LENGTH });
  if (state.description.trim().length > DESCRIPTION_MAX_LENGTH)
    errors.description = t('validation.maxLength', { count: DESCRIPTION_MAX_LENGTH });
  if (state.location.trim().length > LOCATION_MAX_LENGTH)
    errors.location = t('validation.maxLength', { count: LOCATION_MAX_LENGTH });

  // The game time is optional; when given, it must be ahead and within the window.
  const startsAtError = state.startsAt ? startTimeError(state.startsAt, now, MAX_DAYS_AHEAD, t) : undefined;
  if (startsAtError) errors.startsAt = startsAtError;

  if (state.playersNeeded < MIN_PLAYERS_NEEDED || state.playersNeeded > MAX_PLAYERS_NEEDED)
    errors.playersNeeded = t('validation.range', { min: MIN_PLAYERS_NEEDED, max: MAX_PLAYERS_NEEDED });
  return errors;
};

export const toListingInput = (state: ListingFormState): BoardListingCreateInput => ({
  title: state.title.trim(),
  description: state.description.trim() || null,
  location: state.location.trim() || null,
  startsAt: fromDateTimeLocalInput(state.startsAt),
  playersNeeded: state.playersNeeded,
  wantedLine: state.wantedLine ? (Number(state.wantedLine) as PositionLine) : null,
});
