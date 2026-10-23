import type { SkillRating } from '@/features/teams/types';
import type { PlayerPosition, TeamRole } from '@/shared/domain/enums';

/**
 * PlayerCardDto: one card for the player across all their teams. Each team's ratings count in proportion to the
 * votes the player got there; without votes (or teams) every attribute is a neutral 5.0 with no votes.
 */
export interface PlayerCardData {
  /** "Name Surname", or the user name. */
  displayName: string;
  /** Null without a photo and while profile photos are switched off by the admin. */
  photoUrl: string | null;
  /** 1-10. */
  overallRating: number;
  /** Null until rated anywhere. */
  bestPosition: PlayerPosition | null;
  /** From the team where the player got the most votes. */
  primaryPosition: PlayerPosition | null;
  /** All eight attributes, in enum order. */
  skillRatings: SkillRating[];
  /** Where the ratings come from; only on the player's own card (empty when shared with others). */
  teams: PlayerCardTeam[];
}

export interface PlayerCardTeam {
  teamId: string;
  name: string;
  shortName: string | null;
  logoUrl: string | null;
  primaryColor: string | null;
  role: TeamRole;
  shirtNumber: number | null;
  /** The overall rating in this team alone. */
  overallRating: number;
  /** Skill votes the player got in this team. */
  voteCount: number;
}
