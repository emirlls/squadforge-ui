/** Ratings are 1-10 decimals on the API. */
export const formatRating = (value: number | null | undefined, digits = 1) =>
  value == null ? '–' : value.toFixed(digits);

/** Percentages arrive as 0-100 (e.g. TeamRecordDto.WinRate). */
export const formatPercent = (value: number | null | undefined) => (value == null ? '–' : `${Math.round(value)}%`);

export type RatingTier = 'elite' | 'gold' | 'silver' | 'bronze';

export const ratingTier = (value: number | null | undefined): RatingTier => {
  if (value == null) return 'bronze';
  if (value >= 8.5) return 'elite';
  if (value >= 7) return 'gold';
  if (value >= 5.5) return 'silver';
  return 'bronze';
};

export const pluralize = (count: number, one: string, other: string) => (count === 1 ? one : other);
