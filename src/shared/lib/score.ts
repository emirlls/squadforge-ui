/** MatchConstants.MaxScore: the API accepts 0-99 goals per side, for results and predictions alike. */
export const MAX_SCORE = 99;

/** A whole number of goals within 0-99. */
export const clampScore = (value: number) =>
  Number.isFinite(value) ? Math.min(MAX_SCORE, Math.max(0, Math.trunc(value))) : 0;

/** What the user typed into a score box: digits only, empty as 0, capped at the maximum. */
export const parseScoreInput = (text: string) => {
  const digits = text.replace(/\D/g, '');
  return digits ? clampScore(Number(digits)) : 0;
};
