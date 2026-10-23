import type { BoardPreferences } from '../types';

/** Listings are matched by city, so following the board needs one (otherwise every city's listings would show). */
export const canFollow = (preferences: BoardPreferences) => preferences.cityCode != null;

/** The saved preferences let the feed load: following, in a city. */
export const isFollowing = (preferences: BoardPreferences | undefined) =>
  !!preferences?.followsOpenBoard && canFollow(preferences);

/** Picks a city; clearing it stops following as well. */
export const withCity = (preferences: BoardPreferences, cityCode: number | null): BoardPreferences => ({
  cityCode,
  followsOpenBoard: cityCode != null && preferences.followsOpenBoard,
});

/** Turns following on or off; on is ignored until a city is picked. */
export const withFollowing = (preferences: BoardPreferences, follows: boolean): BoardPreferences => ({
  ...preferences,
  followsOpenBoard: follows && canFollow(preferences),
});

export const samePreferences = (a: BoardPreferences, b: BoardPreferences) =>
  a.cityCode === b.cityCode && a.followsOpenBoard === b.followsOpenBoard;
