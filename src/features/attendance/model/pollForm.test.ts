import type { TFunction } from 'i18next';
import { describe, expect, it } from 'vitest';
import { MatchStatus } from '@/shared/domain/enums';
import { toDateTimeLocalInput } from '@/shared/lib/datetime';
import {
  eligibleMatches,
  emptyAttendanceForm,
  isEligibleMatch,
  MAX_DAYS_AHEAD,
  toCreateInput,
  validateAttendanceForm,
  type AttendanceFormState,
} from './pollForm';

const NOW = Date.parse('2026-10-23T12:00:00Z');
const HOUR = 60 * 60_000;
const DAY = 24 * HOUR;

const iso = (offsetMs: number) => new Date(NOW + offsetMs).toISOString();
const input = (offsetMs: number) => toDateTimeLocalInput(new Date(NOW + offsetMs));

/** Returns the key, so the tests read which rule failed. */
const t = ((key: string) => key) as unknown as TFunction;

const fixture = (id: string, status: MatchStatus, kickoffAt: string | null) => ({ id, status, kickoffAt });

describe('isEligibleMatch', () => {
  it('accepts upcoming matches without a kick-off time or starting within the window', () => {
    expect(isEligibleMatch(fixture('a', MatchStatus.AwaitingOpponent, null), NOW)).toBe(true);
    expect(isEligibleMatch(fixture('b', MatchStatus.Scheduled, iso(2 * HOUR)), NOW)).toBe(true);
    expect(isEligibleMatch(fixture('c', MatchStatus.Scheduled, iso(MAX_DAYS_AHEAD * DAY)), NOW)).toBe(true);
  });

  it('rejects played, pending or cancelled matches and kick-offs outside the window', () => {
    expect(isEligibleMatch(fixture('a', MatchStatus.ResultPending, iso(-HOUR)), NOW)).toBe(false);
    expect(isEligibleMatch(fixture('b', MatchStatus.Completed, iso(-DAY)), NOW)).toBe(false);
    expect(isEligibleMatch(fixture('c', MatchStatus.Cancelled, iso(DAY)), NOW)).toBe(false);
    expect(isEligibleMatch(fixture('d', MatchStatus.Scheduled, iso(-HOUR)), NOW)).toBe(false);
    expect(isEligibleMatch(fixture('e', MatchStatus.Scheduled, iso(MAX_DAYS_AHEAD * DAY + HOUR)), NOW)).toBe(
      false,
    );
  });
});

describe('eligibleMatches', () => {
  it('keeps the eligible ones, soonest first and those without a time last', () => {
    const matches = [
      fixture('later', MatchStatus.Scheduled, iso(3 * DAY)),
      fixture('open', MatchStatus.AwaitingOpponent, null),
      fixture('played', MatchStatus.Completed, iso(-DAY)),
      fixture('soon', MatchStatus.AwaitingOpponent, iso(DAY)),
    ];
    expect(eligibleMatches(matches, NOW).map((m) => m.id)).toEqual(['soon', 'later', 'open']);
  });
});

describe('validateAttendanceForm', () => {
  const free = (overrides: Partial<AttendanceFormState> = {}): AttendanceFormState => ({
    ...emptyAttendanceForm('Kim geliyor?'),
    startsAt: input(DAY),
    ...overrides,
  });

  it('accepts a free-standing game within the window', () => {
    expect(validateAttendanceForm(free(), undefined, t, NOW)).toEqual({});
  });

  it('needs a title, a future start time at most 60 days ahead and at least one picked player', () => {
    expect(validateAttendanceForm(free({ title: '  ' }), undefined, t, NOW).title).toBe(
      'validation.required',
    );
    expect(validateAttendanceForm(free({ title: 'x'.repeat(129) }), undefined, t, NOW).title).toBe(
      'validation.maxLength',
    );
    expect(validateAttendanceForm(free({ startsAt: '' }), undefined, t, NOW).startsAt).toBe(
      'validation.required',
    );
    expect(validateAttendanceForm(free({ startsAt: input(-HOUR) }), undefined, t, NOW).startsAt).toBe(
      'validation.future',
    );
    expect(validateAttendanceForm(free({ startsAt: input(61 * DAY) }), undefined, t, NOW).startsAt).toBe(
      'validation.maxDaysAhead',
    );
    expect(validateAttendanceForm(free({ audience: 'selected' }), undefined, t, NOW).memberIds).toBe(
      'validation.selectAtLeast',
    );
  });

  it('uses the kick-off of a match that has one and asks for a time otherwise', () => {
    const state = free({ target: 'match', matchId: 'm', startsAt: '' });
    expect(validateAttendanceForm(state, fixture('m', MatchStatus.Scheduled, iso(DAY)), t, NOW)).toEqual({});
    expect(
      validateAttendanceForm(state, fixture('m', MatchStatus.AwaitingOpponent, null), t, NOW).startsAt,
    ).toBe('validation.required');
    expect(validateAttendanceForm(state, undefined, t, NOW)).toEqual({ matchId: 'validation.required' });
  });
});

describe('toCreateInput', () => {
  it('sends the start time only when the server cannot take it from the match', () => {
    const state = { ...emptyAttendanceForm(' Kim geliyor? ', 'm'), startsAt: input(DAY) };
    expect(toCreateInput(state, fixture('m', MatchStatus.Scheduled, iso(2 * DAY)))).toEqual({
      title: 'Kim geliyor?',
      description: null,
      matchId: 'm',
      startsAt: null,
      inviteeMemberIds: null,
    });
    expect(toCreateInput(state, fixture('m', MatchStatus.AwaitingOpponent, null)).startsAt).toBe(iso(DAY));
  });

  it('asks only the picked players of a selected-players poll and drops the match of a free game', () => {
    const state = {
      ...emptyAttendanceForm('Antrenman'),
      startsAt: input(DAY),
      audience: 'selected' as const,
    };
    expect(toCreateInput({ ...state, memberIds: ['a', 'b'], matchId: 'stale' }, undefined)).toMatchObject({
      matchId: null,
      startsAt: iso(DAY),
      inviteeMemberIds: ['a', 'b'],
    });
  });
});
