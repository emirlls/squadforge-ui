import { clampInteger, parseIntegerInput } from './number';

/** MatchConstants.MaxScore: the API accepts 0-99 goals per side, for results and predictions alike. */
export const MAX_SCORE = 99;

/** A whole number of goals within 0-99. */
export const clampScore = (value: number) => clampInteger(value, 0, MAX_SCORE);

/** What the user typed into a score box: digits only, empty as 0, capped at the maximum. */
export const parseScoreInput = (text: string) => parseIntegerInput(text, 0, MAX_SCORE);
