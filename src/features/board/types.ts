import type { MatchTeam } from '@/features/matches/types';
import type { PlayerCardData } from '@/features/playerCards/types';
import type { BoardApplicationStatus, PlayerPosition, PositionLine } from '@/shared/domain/enums';

/** Who sees the board: only followers with a city, and then only the listings of teams in that city. */
export interface BoardPreferences {
  /** Plate code (see the cities lookup). */
  cityCode: number | null;
  /** Requires a city. */
  followsOpenBoard: boolean;
}

/** The signed-in user's own application, as they filled it in. */
export interface OwnBoardApplication {
  id: string;
  age: number | null;
  position: PlayerPosition | null;
  message: string | null;
  contactPhone: string | null;
  sharesPlayerCard: boolean;
  status: BoardApplicationStatus;
  creationTime: string;
  decidedAt: string | null;
}

/** BoardListingDto: a team's call for players, shown in the team's city. */
export interface BoardListing {
  id: string;
  team: MatchTeam;
  cityCode: number;
  title: string;
  description: string | null;
  /** District or pitch, e.g. "Kadıköy". */
  location: string | null;
  /** The game time; the listing closes then. */
  startsAt: string | null;
  playersNeeded: number;
  wantedLine: PositionLine | null;
  /** The game time, or the end of the fixed period without one. */
  expiresAt: string;
  isOpen: boolean;
  /** The caller is the team's head coach: may close it and see the applications. */
  canManage: boolean;
  myApplication: OwnBoardApplication | null;
  /** Only for the head coach; null for everyone else. */
  applicationCount: number | null;
  pendingApplicationCount: number | null;
  creationTime: string;
}

/** An application as the listing's head coach sees it. */
export interface BoardApplication {
  id: string;
  listingId: string;
  applicantUserId: string;
  displayName: string;
  /** Null without a photo and while profile photos are switched off. */
  photoUrl: string | null;
  age: number | null;
  position: PlayerPosition | null;
  message: string | null;
  /** Shared with this listing's head coach only. */
  contactPhone: string | null;
  status: BoardApplicationStatus;
  creationTime: string;
  decidedAt: string | null;
  /** The applicant's overall card when they shared it; its teams are always empty. */
  playerCard: PlayerCardData | null;
}

export interface BoardListingCreateInput {
  title: string;
  description: string | null;
  location: string | null;
  /** In the future, at most 60 days ahead; without it the listing runs for 14 days. */
  startsAt: string | null;
  playersNeeded: number;
  wantedLine: PositionLine | null;
}

/** Everything but the card choice is optional; applying again updates a pending application. */
export interface BoardApplyInput {
  age: number | null;
  position: PlayerPosition | null;
  message: string | null;
  contactPhone: string | null;
  sharesPlayerCard: boolean;
}
