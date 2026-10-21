import type { TFunction } from 'i18next';
import { fromDateTimeLocalInput, toDateTimeLocalInput } from '@/shared/lib/datetime';
import type { Match, MatchDetailsUpdateInput } from '../types';

/** MatchConstants */
export const MIN_DURATION = 20;
export const MAX_DURATION = 180;

/** Raw form values (inputs are strings) for kick-off, duration, venue and notes. */
export interface MatchFormState {
  kickoffAt: string;
  durationMinutes: string;
  venueName: string;
  venueAddress: string;
  latitude: string;
  longitude: string;
  notes: string;
}

export type MatchFormErrors = Partial<Record<keyof MatchFormState, string>>;

export const emptyMatchForm = (): MatchFormState => ({
  kickoffAt: '',
  durationMinutes: '60',
  venueName: '',
  venueAddress: '',
  latitude: '',
  longitude: '',
  notes: '',
});

export const matchFormFrom = (match: Match): MatchFormState => ({
  kickoffAt: toDateTimeLocalInput(match.kickoffAt),
  durationMinutes: String(match.durationMinutes),
  venueName: match.venue?.name ?? '',
  venueAddress: match.venue?.address ?? '',
  latitude: match.venue?.latitude?.toString() ?? '',
  longitude: match.venue?.longitude?.toString() ?? '',
  notes: match.notes ?? '',
});

const parseNumber = (value: string) => (value.trim() === '' ? null : Number(value.replace(',', '.')));

/** Mirrors the API rules (KickoffInPast, InvalidDuration, InvalidCoordinates) so mistakes show before sending. */
export const validateMatchForm = (state: MatchFormState, t: TFunction, now: number): MatchFormErrors => {
  const errors: MatchFormErrors = {};
  const kickoff = fromDateTimeLocalInput(state.kickoffAt);
  if (state.kickoffAt && (!kickoff || new Date(kickoff).getTime() < now)) errors.kickoffAt = t('validation.future');

  const duration = Number(state.durationMinutes);
  if (!Number.isInteger(duration) || duration < MIN_DURATION || duration > MAX_DURATION)
    errors.durationMinutes = t('validation.range', { min: MIN_DURATION, max: MAX_DURATION });

  const latitude = parseNumber(state.latitude);
  const longitude = parseNumber(state.longitude);
  if (latitude != null && (Number.isNaN(latitude) || latitude < -90 || latitude > 90))
    errors.latitude = t('validation.range', { min: -90, max: 90 });
  if (longitude != null && (Number.isNaN(longitude) || longitude < -180 || longitude > 180))
    errors.longitude = t('validation.range', { min: -180, max: 180 });

  const hasVenueDetails = !!(state.venueAddress.trim() || state.latitude.trim() || state.longitude.trim());
  if (hasVenueDetails && !state.venueName.trim()) errors.venueName = t('validation.required');
  return errors;
};

export const toMatchDetails = (state: MatchFormState): MatchDetailsUpdateInput => ({
  kickoffAt: fromDateTimeLocalInput(state.kickoffAt),
  durationMinutes: Number(state.durationMinutes),
  venue: state.venueName.trim()
    ? {
        name: state.venueName.trim(),
        address: state.venueAddress.trim() || null,
        latitude: parseNumber(state.latitude),
        longitude: parseNumber(state.longitude),
      }
    : null,
  notes: state.notes.trim() || null,
});
