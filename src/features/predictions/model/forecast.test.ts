import { describe, expect, it } from 'vitest';
import type { ScoreForecast } from '../types';
import { forecastBasis, outcomeShares, teamBarColors, toPercents } from './forecast';

const forecast = (overrides: Partial<ScoreForecast> = {}): ScoreForecast => ({
  homeScore: 5,
  awayScore: 3,
  expectedHomeGoals: 4.7,
  expectedAwayGoals: 3.5,
  homeWinProbability: 0.567,
  drawProbability: 0.121,
  awayWinProbability: 0.312,
  homeMatchesConsidered: 4,
  awayMatchesConsidered: 2,
  headToHeadMatchesConsidered: 1,
  ...overrides,
});

const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);

describe('toPercents', () => {
  it('rounds to whole percentages that add up to exactly 100', () => {
    const cases = [
      [0.333, 0.333, 0.334],
      [0.335, 0.335, 0.33],
      [0.567, 0.121, 0.312],
      [0.005, 0.005, 0.99],
      [0.2, 0.3, 0.4], // sums to 0.9: shares are taken of the total
    ];
    for (const probabilities of cases) expect(sum(toPercents(probabilities))).toBe(100);
    expect(toPercents([0.567, 0.121, 0.312])).toEqual([57, 12, 31]);
  });

  it('gives the leftover points to the largest remainders, the earlier entry on a tie', () => {
    expect(toPercents([1, 1, 1])).toEqual([34, 33, 33]);
    expect(toPercents([0.124, 0.438, 0.438])).toEqual([12, 44, 44]);
  });

  it('keeps a certain outcome at 100 and is all 0 without probabilities', () => {
    expect(toPercents([1, 0, 0])).toEqual([100, 0, 0]);
    expect(toPercents([0, 0, 0])).toEqual([0, 0, 0]);
    expect(toPercents([Number.NaN, -1, 0])).toEqual([0, 0, 0]);
  });
});

describe('outcomeShares', () => {
  it('names the home win, draw and away win shares', () => {
    expect(outcomeShares(forecast())).toEqual({ homeWin: 57, draw: 12, awayWin: 31 });
  });
});

describe('forecastBasis', () => {
  it('lists the results the forecast is based on', () => {
    expect(forecastBasis(forecast())).toEqual({ kind: 'history', home: 4, away: 2, headToHead: 1 });
    expect(forecastBasis(forecast({ homeMatchesConsidered: 0, awayMatchesConsidered: 0 }))).toEqual({
      kind: 'history',
      home: 0,
      away: 0,
      headToHead: 1,
    });
  });

  it('falls back to the typical score line without any history', () => {
    expect(
      forecastBasis(
        forecast({ homeMatchesConsidered: 0, awayMatchesConsidered: 0, headToHeadMatchesConsidered: 0 }),
      ),
    ).toEqual({ kind: 'typical' });
  });
});

describe('teamBarColors', () => {
  it('uses the team colours when both are visible and clearly different', () => {
    expect(teamBarColors('#16a34a', '#dc2626')).toEqual({ home: '#16a34a', away: '#dc2626' });
  });

  it('falls back to the theme for missing, invisible or look-alike colours', () => {
    expect(teamBarColors(null, '#dc2626')).toBeNull();
    expect(teamBarColors('#16a34a', 'red')).toBeNull();
    expect(teamBarColors('#000000', '#dc2626')).toBeNull();
    expect(teamBarColors('#16a34a', '#ffffff')).toBeNull();
    expect(teamBarColors('#16a34a', '#15803d')).toBeNull();
  });
});
