import type { TFunction } from 'i18next';
import type { MatchSummary } from '@/features/matches/types';
import { MatchStatus } from '@/shared/domain/enums';
import { fromDateTimeLocalInput, parseApiDate } from '@/shared/lib/datetime';
import type { AttendancePollCreateInput } from '../types';

/** AttendancePollConstants */
export const TITLE_MAX_LENGTH = 128;
export const DESCRIPTION_MAX_LENGTH = 512;
export const MAX_DAYS_AHEAD = 60;

const DAY_MS = 24 * 60 * 60_000;

/** The latest start time the API accepts, from the given moment. */
export const latestStart = (now: number) => now + MAX_DAYS_AHEAD * DAY_MS;

type Fixture = Pick<MatchSummary, 'status' | 'kickoffAt'>;

const kickoffTime = (match: Fixture) => parseApiDate(match.kickoffAt)?.getTime() ?? null;

/**
 * A poll can be opened for a match that is not played yet (AwaitingOpponent / Scheduled) whose kick-off, when set,
 * is still ahead and within the allowed window.
 */
export const isEligibleMatch = (match: Fixture, now: number) => {
  if (match.status !== MatchStatus.AwaitingOpponent && match.status !== MatchStatus.Scheduled) return false;
  const kickoff = kickoffTime(match);
  return kickoff == null || (kickoff > now && kickoff <= latestStart(now));
};

/** The eligible matches, soonest kick-off first and those without a time last. */
export const eligibleMatches = <T extends Fixture>(matches: T[], now: number): T[] =>
  matches
    .filter((match) => isEligibleMatch(match, now))
    .sort(
      (a, b) => (kickoffTime(a) ?? Number.MAX_SAFE_INTEGER) - (kickoffTime(b) ?? Number.MAX_SAFE_INTEGER),
    );

export type PollTarget = 'match' | 'free';
export type PollAudience = 'team' | 'selected';

/** Raw form values (inputs are strings) of a new attendance poll. */
export interface AttendanceFormState {
  title: string;
  description: string;
  target: PollTarget;
  matchId: string;
  /** datetime-local value; ignored for a match with a kick-off time. */
  startsAt: string;
  audience: PollAudience;
  memberIds: string[];
}

export type AttendanceFormErrors = Partial<Record<keyof AttendanceFormState, string>>;

export const emptyAttendanceForm = (title: string, matchId?: string): AttendanceFormState => ({
  title,
  description: '',
  target: matchId ? 'match' : 'free',
  matchId: matchId ?? '',
  startsAt: '',
  audience: 'team',
  memberIds: [],
});

/** The start time comes from the form without a match, or for a chosen match that has no kick-off time yet. */
export const needsStartTime = (state: AttendanceFormState, match: Fixture | undefined) =>
  state.target === 'free' || (!!match && !match.kickoffAt);

/** Mirrors the API rules (InvalidStartTime and the DTO validators) so mistakes show before sending. */
export const validateAttendanceForm = (
  state: AttendanceFormState,
  match: Fixture | undefined,
  t: TFunction,
  now: number,
): AttendanceFormErrors => {
  const errors: AttendanceFormErrors = {};
  const title = state.title.trim();
  if (!title) errors.title = t('validation.required');
  else if (title.length > TITLE_MAX_LENGTH)
    errors.title = t('validation.maxLength', { count: TITLE_MAX_LENGTH });
  if (state.description.trim().length > DESCRIPTION_MAX_LENGTH)
    errors.description = t('validation.maxLength', { count: DESCRIPTION_MAX_LENGTH });

  if (state.target === 'match' && !match) errors.matchId = t('validation.required');
  if (needsStartTime(state, match)) {
    const iso = fromDateTimeLocalInput(state.startsAt);
    const startsAt = iso ? new Date(iso).getTime() : null;
    if (startsAt == null) errors.startsAt = t('validation.required');
    else if (startsAt <= now) errors.startsAt = t('validation.future');
    else if (startsAt > latestStart(now))
      errors.startsAt = t('attendance.maxDaysAhead', { count: MAX_DAYS_AHEAD });
  }

  if (state.audience === 'selected' && state.memberIds.length === 0)
    errors.memberIds = t('validation.selectAtLeast', { count: 1 });
  return errors;
};

export const toCreateInput = (
  state: AttendanceFormState,
  match: Fixture | undefined,
): AttendancePollCreateInput => ({
  title: state.title.trim(),
  description: state.description.trim() || null,
  matchId: state.target === 'match' ? state.matchId : null,
  startsAt: needsStartTime(state, match) ? fromDateTimeLocalInput(state.startsAt) : null,
  inviteeMemberIds: state.audience === 'selected' ? state.memberIds : null,
});
