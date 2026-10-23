import type { TFunction } from 'i18next';
import { describe, expect, it } from 'vitest';
import { toDateTimeLocalInput } from './datetime';
import { latestStartTime, startTimeError } from './startTime';

const NOW = Date.parse('2026-10-23T12:00:00Z');
const HOUR = 60 * 60_000;
const DAY = 24 * HOUR;

const input = (offsetMs: number) => toDateTimeLocalInput(new Date(NOW + offsetMs));

/** Returns the key, so the tests read which rule failed. */
const t = ((key: string) => key) as unknown as TFunction;

describe('latestStartTime', () => {
  it('is the given number of days ahead', () => {
    expect(latestStartTime(NOW, 60)).toBe(NOW + 60 * DAY);
  });
});

describe('startTimeError', () => {
  it('accepts a future time within the window', () => {
    expect(startTimeError(input(DAY), NOW, 60, t)).toBeUndefined();
    expect(startTimeError(input(60 * DAY), NOW, 60, t)).toBeUndefined();
  });

  it('needs a time, in the future and at most the given days ahead', () => {
    expect(startTimeError('', NOW, 60, t)).toBe('validation.required');
    expect(startTimeError(input(-HOUR), NOW, 60, t)).toBe('validation.future');
    expect(startTimeError(input(61 * DAY), NOW, 60, t)).toBe('validation.maxDaysAhead');
  });
});
