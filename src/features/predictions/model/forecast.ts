import { colorDistance, isHexColor, luminance } from '@/shared/lib/color';
import type { ScoreForecast } from '../types';

/**
 * Probabilities as whole percentages that add up to exactly 100: each gets its rounded-down share and the points
 * left over go to the largest remainders (earlier entries win ties). All 0 when there is nothing to share.
 */
export const toPercents = (probabilities: number[]): number[] => {
  const values = probabilities.map((p) => (Number.isFinite(p) ? Math.max(0, p) : 0));
  const total = values.reduce((sum, p) => sum + p, 0);
  if (total <= 0) return values.map(() => 0);

  const exact = values.map((p) => (p / total) * 100);
  const percents = exact.map(Math.floor);
  const leftover = 100 - percents.reduce((sum, p) => sum + p, 0);
  const roundedUp = exact
    .map((value, index) => ({ index, remainder: value - percents[index] }))
    .sort((a, b) => b.remainder - a.remainder || a.index - b.index)
    .slice(0, leftover);
  for (const { index } of roundedUp) percents[index] += 1;
  return percents;
};

export interface OutcomeShares {
  homeWin: number;
  draw: number;
  awayWin: number;
}

/** Home win / draw / away win as percentages that add up to 100. */
export const outcomeShares = (forecast: ScoreForecast): OutcomeShares => {
  const [homeWin, draw, awayWin] = toPercents([
    forecast.homeWinProbability,
    forecast.drawProbability,
    forecast.awayWinProbability,
  ]);
  return { homeWin, draw, awayWin };
};

export type ForecastBasis =
  { kind: 'history'; home: number; away: number; headToHead: number } | { kind: 'typical' };

/** What the forecast leans on: the teams' recent results and meetings, or a typical score while there are none. */
export const forecastBasis = (forecast: ScoreForecast): ForecastBasis => {
  const home = forecast.homeMatchesConsidered;
  const away = forecast.awayMatchesConsidered;
  const headToHead = forecast.headToHeadMatchesConsidered;
  return home + away + headToHead === 0 ? { kind: 'typical' } : { kind: 'history', home, away, headToHead };
};

const MIN_LUMINANCE = 0.15;
const MAX_LUMINANCE = 0.85;
const MIN_DISTANCE = 90;

/** Visible on both the light and the dark track: neither near-black nor near-white. */
const isVisible = (color: string | null | undefined): color is string =>
  isHexColor(color) && luminance(color) >= MIN_LUMINANCE && luminance(color) <= MAX_LUMINANCE;

/**
 * The teams' own colours for the win segments of the probability bar, when both show in either theme and cannot be
 * mistaken for each other; null means falling back to the theme's colours.
 */
export const teamBarColors = (
  home: string | null | undefined,
  away: string | null | undefined,
): { home: string; away: string } | null =>
  isVisible(home) && isVisible(away) && colorDistance(home, away) >= MIN_DISTANCE ? { home, away } : null;
