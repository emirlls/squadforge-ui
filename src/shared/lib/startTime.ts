import type { TFunction } from 'i18next';
import { fromDateTimeLocalInput } from './datetime';

const DAY_MS = 24 * 60 * 60_000;

/** The latest start time the API accepts, `maxDaysAhead` days from the given moment. */
export const latestStartTime = (now: number, maxDaysAhead: number) => now + maxDaysAhead * DAY_MS;

/**
 * Why a datetime-local start time would be refused: missing, not in the future, or more than `maxDaysAhead` days
 * ahead (the API rule of attendance polls and board listings). Undefined when it is fine.
 */
export const startTimeError = (value: string, now: number, maxDaysAhead: number, t: TFunction) => {
  const iso = fromDateTimeLocalInput(value);
  const startsAt = iso ? new Date(iso).getTime() : null;
  if (startsAt == null) return t('validation.required');
  if (startsAt <= now) return t('validation.future');
  if (startsAt > latestStartTime(now, maxDaysAhead))
    return t('validation.maxDaysAhead', { count: maxDaysAhead });
  return undefined;
};
