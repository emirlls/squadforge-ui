import { SkillAttribute } from '@/shared/domain/enums';
import type { RatingTier } from '@/shared/lib/format';

/** The six attributes on the card's face, as on the squad cards. */
export const showcaseSkills = [
  SkillAttribute.Pace,
  SkillAttribute.Finishing,
  SkillAttribute.Passing,
  SkillAttribute.Dribbling,
  SkillAttribute.Defending,
  SkillAttribute.Physicality,
] as const;

export interface ShowcaseCard {
  overall: number;
  /** In the order of `showcaseSkills`. */
  skills: number[];
  votes: number;
}

/** The demo striker's card, as in the squad screenshot; shown first. */
export const demoCard: ShowcaseCard = { overall: 8.3, skills: [8.2, 9.2, 5.9, 7.0, 3.0, 6.9], votes: 12 };

/** The overall a recount draws from. */
export const SCORE_RANGE = [5, 10] as const;

/** Each tier's share of that range, matching `ratingTier`'s thresholds (5.5, 7.0, 8.5). */
export const tierRanges: Record<RatingTier, readonly [number, number]> = {
  bronze: [5.0, 5.4],
  silver: [5.5, 6.9],
  gold: [7.0, 8.4],
  elite: [8.5, 10.0],
};

const oneDecimal = (value: number) => Math.round(value * 10) / 10;
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/**
 * A freshly counted card: the overall anywhere in `range` (one decimal), the skills scattered up to two points
 * around it (within 1-10, as on the API) and 6-24 votes.
 */
export const randomCard = (
  range: readonly [number, number] = SCORE_RANGE,
  random: () => number = Math.random,
): ShowcaseCard => {
  const [min, max] = range;
  const overall = oneDecimal(min + random() * (max - min));
  return {
    overall,
    skills: showcaseSkills.map(() => oneDecimal(clamp(overall + random() * 4 - 2, 1, 10))),
    votes: 6 + Math.floor(random() * 19),
  };
};
