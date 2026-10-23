import type { PlayerPosition, PreferredFoot, SkillAttribute, TeamRole } from '@/shared/domain/enums';
import type { PagedRequest } from '@/shared/api/types';

export interface SkillRating {
  attribute: SkillAttribute;
  value: number;
  voteCount: number;
}

export interface TeamMember {
  id: string;
  userId: string;
  displayName: string;
  role: TeamRole;
  shirtNumber: number | null;
  primaryPosition: PlayerPosition | null;
  secondaryPosition: PlayerPosition | null;
  preferredFoot: PreferredFoot | null;
  joinedAt: string;
  overallRating: number;
  bestPosition: PlayerPosition | null;
  skillRatings: SkillRating[];
  /** Null without a photo and while profile photos are switched off by the admin. */
  photoUrl: string | null;
}

export interface Team {
  id: string;
  name: string;
  shortName: string | null;
  description: string | null;
  homeGround: string | null;
  /** Plate code of the team's city (see the cities lookup). */
  cityCode: number | null;
  primaryColor: string | null;
  secondaryColor: string | null;
  logoUrl: string | null;
  headCoachUserId: string;
  creationTime: string;
  members: TeamMember[];
}

export interface TeamSummary {
  id: string;
  name: string;
  shortName: string | null;
  primaryColor: string | null;
  secondaryColor: string | null;
  logoUrl: string | null;
  memberCount: number;
  headCoachUserId: string;
  myRole: TeamRole | null;
  cityCode: number | null;
}

export interface TeamProfileInput {
  name: string;
  shortName: string | null;
  description: string | null;
  homeGround: string | null;
  primaryColor: string | null;
  secondaryColor: string | null;
  /** The update replaces the whole profile, so null clears the city. */
  cityCode: number | null;
}

export interface TeamCreateInput extends TeamProfileInput {
  displayName: string | null;
}

export interface TeamMemberUpdateInput {
  displayName: string;
  shirtNumber: number | null;
  primaryPosition: PlayerPosition | null;
  secondaryPosition: PlayerPosition | null;
  preferredFoot: PreferredFoot | null;
}

export interface TeamAdminListInput extends PagedRequest {
  filter?: string;
}

/** Visual identity shared by every DTO that describes a team. */
export interface TeamBrand {
  name: string;
  shortName?: string | null;
  logoUrl?: string | null;
  primaryColor?: string | null;
  secondaryColor?: string | null;
}
