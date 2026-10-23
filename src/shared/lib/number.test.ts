import { describe, expect, it } from 'vitest';
import { clampInteger, parseIntegerInput } from './number';

describe('clampInteger', () => {
  it('keeps whole numbers within the range', () => {
    expect([0, 1, 7, 20, 21, 3.9].map((value) => clampInteger(value, 1, 20))).toEqual([1, 1, 7, 20, 20, 3]);
  });

  it('treats anything that is not a number as the minimum', () => {
    expect(clampInteger(Number.NaN, 1, 20)).toBe(1);
    expect(clampInteger(Number.NEGATIVE_INFINITY, 1, 20)).toBe(1);
  });
});

describe('parseIntegerInput', () => {
  it('reads the typed digits within the range', () => {
    expect(parseIntegerInput('5', 1, 20)).toBe(5);
    expect(parseIntegerInput(' 1a2 ', 1, 20)).toBe(12);
    expect(parseIntegerInput('99', 1, 20)).toBe(20);
  });

  it('reads an emptied box as the minimum', () => {
    expect(parseIntegerInput('', 1, 20)).toBe(1);
    expect(parseIntegerInput('0', 1, 20)).toBe(1);
  });
});
