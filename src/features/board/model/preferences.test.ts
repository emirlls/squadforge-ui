import { describe, expect, it } from 'vitest';
import { canFollow, isFollowing, samePreferences, withCity, withFollowing } from './preferences';

const ISTANBUL = 34;

describe('following the board', () => {
  it('needs a city', () => {
    expect(canFollow({ cityCode: null, followsOpenBoard: false })).toBe(false);
    expect(canFollow({ cityCode: ISTANBUL, followsOpenBoard: false })).toBe(true);
  });

  it('cannot be turned on without a city', () => {
    expect(withFollowing({ cityCode: null, followsOpenBoard: false }, true)).toEqual({
      cityCode: null,
      followsOpenBoard: false,
    });
    expect(withFollowing({ cityCode: ISTANBUL, followsOpenBoard: false }, true)).toEqual({
      cityCode: ISTANBUL,
      followsOpenBoard: true,
    });
    expect(withFollowing({ cityCode: ISTANBUL, followsOpenBoard: true }, false).followsOpenBoard).toBe(false);
  });

  it('stops when the city is cleared and stays on when it changes', () => {
    expect(withCity({ cityCode: ISTANBUL, followsOpenBoard: true }, null)).toEqual({
      cityCode: null,
      followsOpenBoard: false,
    });
    expect(withCity({ cityCode: ISTANBUL, followsOpenBoard: true }, 6)).toEqual({
      cityCode: 6,
      followsOpenBoard: true,
    });
  });

  it('loads the feed only for saved preferences that follow in a city', () => {
    expect(isFollowing(undefined)).toBe(false);
    expect(isFollowing({ cityCode: ISTANBUL, followsOpenBoard: false })).toBe(false);
    expect(isFollowing({ cityCode: null, followsOpenBoard: true })).toBe(false);
    expect(isFollowing({ cityCode: ISTANBUL, followsOpenBoard: true })).toBe(true);
  });
});

describe('samePreferences', () => {
  it('compares the city and the switch', () => {
    const saved = { cityCode: ISTANBUL, followsOpenBoard: true };
    expect(samePreferences(saved, { ...saved })).toBe(true);
    expect(samePreferences(saved, { ...saved, cityCode: 6 })).toBe(false);
    expect(samePreferences(saved, { ...saved, followsOpenBoard: false })).toBe(false);
  });
});
