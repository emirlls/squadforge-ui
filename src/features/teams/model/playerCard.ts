import { SkillAttribute, TeamRole, type PlayerPosition } from '@/shared/domain/enums';
import type { SkillRating, TeamMember } from '../types';

/** What the FIFA-style card shows. A squad member and the profile's overall card both map to it. */
export interface PlayerCardView {
  displayName: string;
  overallRating: number;
  /** Best position from the votes, else the player's own pick. */
  position: PlayerPosition | null;
  skillRatings: SkillRating[];
  shirtNumber: number | null;
  photoUrl: string | null;
  /** Shows the head coach badge. */
  isHeadCoach: boolean;
}

/** The six attributes on the face of a card, in this order (the squad cards and the shareable image). */
export const cardFaceSkills: readonly SkillAttribute[] = [
  SkillAttribute.Pace,
  SkillAttribute.Finishing,
  SkillAttribute.Passing,
  SkillAttribute.Dribbling,
  SkillAttribute.Defending,
  SkillAttribute.Physicality,
];

/** Teammates have voted on at least one attribute. */
export const hasSkillVotes = (ratings: SkillRating[]) => ratings.some((rating) => rating.voteCount > 0);

export const memberCardView = (member: TeamMember): PlayerCardView => ({
  displayName: member.displayName,
  overallRating: member.overallRating,
  position: member.bestPosition ?? member.primaryPosition,
  skillRatings: member.skillRatings,
  shirtNumber: member.shirtNumber,
  photoUrl: member.photoUrl,
  isHeadCoach: member.role === TeamRole.HeadCoach,
});
