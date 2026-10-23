import type { TFunction } from 'i18next';
import { describe, expect, it } from 'vitest';
import { MatchFormat, MatchStatus } from '@/shared/domain/enums';
import type { Match } from '../types';
import {
  emptyMatchForm,
  matchFormFrom,
  toMatchDetails,
  validateMatchForm,
  type MatchFormState,
} from './matchForm';

const NOW = Date.parse('2026-10-23T12:00:00Z');

/** Returns the key, so the tests read which rule failed. */
const t = ((key: string) => key) as unknown as TFunction;

const team = (id: string) => ({ id, name: id, shortName: null, logoUrl: null, primaryColor: null });

const match = (overrides: Partial<Match> = {}): Match => ({
  id: 'match',
  format: MatchFormat.SevenASide,
  status: MatchStatus.Scheduled,
  homeTeam: team('home'),
  awayTeam: team('away'),
  kickoffAt: null,
  durationMinutes: 70,
  venue: null,
  notes: null,
  homeScore: null,
  awayScore: null,
  pendingResult: null,
  mySide: null,
  canManage: true,
  invitation: null,
  homeTeamSheet: [],
  awayTeamSheet: [],
  completedAt: null,
  cancelledAt: null,
  cancellationReason: null,
  creationTime: '2026-10-20T12:00:00Z',
  ...overrides,
});

const form = (overrides: Partial<MatchFormState> = {}): MatchFormState => ({
  ...emptyMatchForm(),
  ...overrides,
});

const point = { latitude: 41.008238, longitude: 28.978359 };

describe('matchFormFrom', () => {
  it('prefills the marked point of the venue', () => {
    const state = matchFormFrom(
      match({
        venue: { name: 'Yıldız Halı Saha', address: 'Kadıköy', latitude: 41.008238, longitude: 28.978359 },
      }),
    );
    expect(state).toMatchObject({ venueName: 'Yıldız Halı Saha', venueAddress: 'Kadıköy', location: point });
  });

  it('has no point for a venue without coordinates or without a venue', () => {
    expect(
      matchFormFrom(match({ venue: { name: 'Saha', address: null, latitude: null, longitude: null } }))
        .location,
    ).toBeNull();
    expect(matchFormFrom(match()).location).toBeNull();
  });
});

describe('validateMatchForm', () => {
  it('accepts a venue without a point and an empty venue', () => {
    expect(validateMatchForm(form({ venueName: 'Saha' }), t, NOW)).toEqual({});
    expect(validateMatchForm(form(), t, NOW)).toEqual({});
  });

  it('asks for the venue name once a point or an address is given', () => {
    expect(validateMatchForm(form({ location: point }), t, NOW)).toEqual({
      venueName: 'validation.required',
    });
    expect(validateMatchForm(form({ venueAddress: 'Kadıköy' }), t, NOW)).toEqual({
      venueName: 'validation.required',
    });
  });

  it('checks the duration range', () => {
    expect(validateMatchForm(form({ durationMinutes: '10' }), t, NOW)).toEqual({
      durationMinutes: 'validation.range',
    });
  });
});

describe('toMatchDetails', () => {
  it('sends the marked point as the venue coordinates', () => {
    expect(toMatchDetails(form({ venueName: ' Saha ', location: point })).venue).toEqual({
      name: 'Saha',
      address: null,
      ...point,
    });
  });

  it('sends neither coordinate without a point', () => {
    expect(toMatchDetails(form({ venueName: 'Saha', venueAddress: 'Kadıköy' })).venue).toEqual({
      name: 'Saha',
      address: 'Kadıköy',
      latitude: null,
      longitude: null,
    });
  });

  it('sends no venue without a name', () => {
    expect(toMatchDetails(form()).venue).toBeNull();
  });
});
