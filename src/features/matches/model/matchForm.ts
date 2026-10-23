import type { TFunction } from 'i18next';
import { fromDateTimeLocalInput, toDateTimeLocalInput } from '@/shared/lib/datetime';
import type { Match, MatchDetailsUpdateInput } from '../types';
import { venuePoint, type GeoPoint } from './venueMap';

/** MatchConstants */
export const MIN_DURATION = 20;
export const MAX_DURATION = 180;

/**
 * Form values for kick-off, duration, venue and notes: the inputs as strings, the venue's optional point as
 * marked on the map.
 */
export interface MatchFormState {
  kickoffAt: string;
  durationMinutes: string;
  venueName: string;
  venueAddress: string;
  location: GeoPoint | null;
  notes: string;
}

export type MatchFormErrors = Partial<Record<keyof MatchFormState, string>>;

export const emptyMatchForm = (): MatchFormState => ({
  kickoffAt: '',
  durationMinutes: '60',
  venueName: '',
  venueAddress: '',
  location: null,
  notes: '',
});

export const matchFormFrom = (match: Match): MatchFormState => ({
  kickoffAt: toDateTimeLocalInput(match.kickoffAt),
  durationMinutes: String(match.durationMinutes),
  venueName: match.venue?.name ?? '',
  venueAddress: match.venue?.address ?? '',
  location: venuePoint(match.venue),
  notes: match.notes ?? '',
});

/**
 * Mirrors the API rules (KickoffInPast, InvalidDuration, a venue needs a name) so mistakes show before sending.
 * The point comes from the map and is always within range.
 */
export const validateMatchForm = (state: MatchFormState, t: TFunction, now: number): MatchFormErrors => {
  const errors: MatchFormErrors = {};
  const kickoff = fromDateTimeLocalInput(state.kickoffAt);
  if (state.kickoffAt && (!kickoff || new Date(kickoff).getTime() < now)) errors.kickoffAt = t('validation.future');

  const duration = Number(state.durationMinutes);
  if (!Number.isInteger(duration) || duration < MIN_DURATION || duration > MAX_DURATION)
    errors.durationMinutes = t('validation.range', { min: MIN_DURATION, max: MAX_DURATION });

  const hasVenueDetails = !!(state.venueAddress.trim() || state.location);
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
        latitude: state.location?.latitude ?? null,
        longitude: state.location?.longitude ?? null,
      }
    : null,
  notes: state.notes.trim() || null,
});
