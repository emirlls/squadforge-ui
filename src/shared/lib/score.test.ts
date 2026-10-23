import { describe, expect, it } from 'vitest';
import { clampScore, MAX_SCORE, parseScoreInput } from './score';

describe('clampScore', () => {
  it('keeps scores within 0-99 as whole numbers', () => {
    expect([-1, 0, 3, 99, 100, 2.7].map(clampScore)).toEqual([0, 0, 3, MAX_SCORE, MAX_SCORE, 2]);
  });

  it('treats anything that is not a number as 0', () => {
    expect(clampScore(Number.NaN)).toBe(0);
    expect(clampScore(Number.POSITIVE_INFINITY)).toBe(0);
  });
});

describe('parseScoreInput', () => {
  it('reads the digits that were typed', () => {
    expect(parseScoreInput('7')).toBe(7);
    expect(parseScoreInput('07')).toBe(7);
    expect(parseScoreInput(' 1a2 ')).toBe(12);
  });

  it('reads an emptied box as 0 and caps long numbers', () => {
    expect(parseScoreInput('')).toBe(0);
    expect(parseScoreInput('-')).toBe(0);
    expect(parseScoreInput('150')).toBe(MAX_SCORE);
  });
});
