import { describe, expect, it } from 'vitest';
import type { MatchSummary } from '@/features/matches/types';
import { MatchFormat, MatchOutcome, MatchSide, MatchStatus, PredictionResult } from '@/shared/domain/enums';
import type { MatchPredictions, ScorePrediction } from '../types';
import {
  fromOurSide,
  hasPredictions,
  isAcceptingPredictions,
  isSavedScore,
  medalOf,
  outcomeFor,
  pointsKindOf,
  scoreOf,
  teammatePredictionCount,
  withMatchPredictions,
} from './predictions';

const NOW = Date.parse('2026-10-23T12:00:00Z');
const HOUR = 60 * 60_000;
const iso = (offsetMs: number) => new Date(NOW + offsetMs).toISOString();

const team = (id: string) => ({ id, name: id, shortName: null, logoUrl: null, primaryColor: null });

const match = (overrides: Partial<MatchSummary> = {}): MatchSummary => ({
  id: 'match',
  format: MatchFormat.SevenASide,
  status: MatchStatus.Scheduled,
  homeTeam: team('home'),
  awayTeam: team('away'),
  kickoffAt: iso(2 * HOUR),
  venueName: null,
  homeScore: null,
  awayScore: null,
  creationTime: iso(-48 * HOUR),
  ...overrides,
});

const prediction = (teamMemberId: string, homeScore = 2, awayScore = 1): ScorePrediction => ({
  teamMemberId,
  displayName: teamMemberId,
  shirtNumber: null,
  homeScore,
  awayScore,
  result: null,
  points: null,
  predictedAt: iso(-HOUR),
});

const item = (overrides: Partial<MatchPredictions> = {}): MatchPredictions => ({
  match: match(),
  teamId: 'home',
  side: MatchSide.Home,
  isOpen: true,
  myPrediction: null,
  predictions: [],
  ...overrides,
});

describe('hasPredictions', () => {
  it('covers matches from the acceptance until the result, but not cancelled or unanswered ones', () => {
    expect(hasPredictions(MatchStatus.Scheduled)).toBe(true);
    expect(hasPredictions(MatchStatus.ResultPending)).toBe(true);
    expect(hasPredictions(MatchStatus.Completed)).toBe(true);
    expect(hasPredictions(MatchStatus.AwaitingOpponent)).toBe(false);
    expect(hasPredictions(MatchStatus.Cancelled)).toBe(false);
  });
});

describe('isAcceptingPredictions', () => {
  it('follows the server until the kick-off passes', () => {
    expect(isAcceptingPredictions(item(), NOW)).toBe(true);
    expect(isAcceptingPredictions(item(), NOW + 3 * HOUR)).toBe(false);
    expect(isAcceptingPredictions(item({ isOpen: false }), NOW)).toBe(false);
  });

  it('stays open without a kick-off time while the server says so', () => {
    expect(isAcceptingPredictions(item({ match: match({ kickoffAt: null }) }), NOW)).toBe(true);
  });
});

describe('fromOurSide / outcomeFor', () => {
  const score = { homeScore: 3, awayScore: 1 };

  it('puts the team’s own goals first', () => {
    expect(fromOurSide(MatchSide.Home, score)).toEqual({ ours: 3, theirs: 1 });
    expect(fromOurSide(MatchSide.Away, score)).toEqual({ ours: 1, theirs: 3 });
  });

  it('reads the same score as a win for one side and a loss for the other', () => {
    expect(outcomeFor(MatchSide.Home, score)).toBe(MatchOutcome.Win);
    expect(outcomeFor(MatchSide.Away, score)).toBe(MatchOutcome.Loss);
    expect(outcomeFor(MatchSide.Away, { homeScore: 2, awayScore: 2 })).toBe(MatchOutcome.Draw);
  });
});

describe('scoreOf / isSavedScore', () => {
  it('starts from the saved prediction, or 0 - 0', () => {
    expect(scoreOf(prediction('me', 4, 2))).toEqual({ homeScore: 4, awayScore: 2 });
    expect(scoreOf(null)).toEqual({ homeScore: 0, awayScore: 0 });
  });

  it('only calls a score saved when that very prediction exists', () => {
    expect(isSavedScore({ homeScore: 2, awayScore: 1 }, prediction('me'))).toBe(true);
    expect(isSavedScore({ homeScore: 2, awayScore: 2 }, prediction('me'))).toBe(false);
    expect(isSavedScore({ homeScore: 0, awayScore: 0 }, null)).toBe(false);
  });
});

describe('pointsKindOf', () => {
  it('maps each result to its pill', () => {
    expect(
      [PredictionResult.ExactScore, PredictionResult.CorrectOutcome, PredictionResult.Missed].map(
        pointsKindOf,
      ),
    ).toEqual(['exact', 'outcome', 'missed']);
  });
});

describe('teammatePredictionCount', () => {
  it('counts everyone but the caller', () => {
    const predictions = [prediction('me'), prediction('ali'), prediction('can')];
    expect(teammatePredictionCount({ predictions }, 'me')).toBe(2);
    expect(teammatePredictionCount({ predictions }, null)).toBe(3);
  });
});

describe('withMatchPredictions', () => {
  it('replaces only the matching card', () => {
    const other = item({ match: match({ id: 'other' }) });
    const page = { totalCount: 2, items: [item(), other] };
    const fresher = item({ myPrediction: prediction('me') });

    const updated = withMatchPredictions(page, fresher);
    expect(updated.items).toEqual([fresher, other]);
    expect(updated.totalCount).toBe(2);
  });
});

describe('medalOf', () => {
  it('gives the podium ranks a medal, shared ranks included', () => {
    expect([1, 1, 2, 3, 4, 0].map(medalOf)).toEqual(['gold', 'gold', 'silver', 'bronze', null, null]);
  });
});
