import type { PagedRequest } from '@/shared/api/types';
import type { MatchFormat, MatchSide, MatchStatus, PlayerPosition } from '@/shared/domain/enums';

export interface MatchTeam {
  id: string;
  name: string;
  shortName: string | null;
  logoUrl: string | null;
  primaryColor: string | null;
}

export interface MatchVenue {
  name: string;
  address: string | null;
  latitude: number | null;
  longitude: number | null;
}

export interface MatchInvitation {
  token: string;
  link: string;
  expiresAt: string;
  isUsable: boolean;
}

export interface MatchPendingResult {
  homeScore: number;
  awayScore: number;
  proposedByTeamId: string;
}

export interface MatchParticipant {
  teamMemberId: string;
  displayName: string;
  shirtNumber: number | null;
  position: PlayerPosition | null;
  isStarter: boolean;
  isCaptain: boolean;
}

export interface Match {
  id: string;
  format: MatchFormat;
  status: MatchStatus;
  homeTeam: MatchTeam;
  awayTeam: MatchTeam | null;
  kickoffAt: string | null;
  durationMinutes: number;
  venue: MatchVenue | null;
  notes: string | null;
  homeScore: number | null;
  awayScore: number | null;
  pendingResult: MatchPendingResult | null;
  /** The caller's side, when they play in the match. */
  mySide: MatchSide | null;
  /** The caller is the head coach of one of the teams. */
  canManage: boolean;
  invitation: MatchInvitation | null;
  homeTeamSheet: MatchParticipant[];
  awayTeamSheet: MatchParticipant[];
  completedAt: string | null;
  cancelledAt: string | null;
  cancellationReason: string | null;
  creationTime: string;
}

export interface MatchSummary {
  id: string;
  format: MatchFormat;
  status: MatchStatus;
  homeTeam: MatchTeam;
  awayTeam: MatchTeam | null;
  kickoffAt: string | null;
  venueName: string | null;
  homeScore: number | null;
  awayScore: number | null;
  creationTime: string;
}

export interface MatchInvitationPreview {
  matchId: string;
  homeTeam: MatchTeam;
  homeCoachName: string;
  format: MatchFormat;
  kickoffAt: string | null;
  durationMinutes: number;
  venue: MatchVenue | null;
  notes: string | null;
  expiresAt: string;
  isUsable: boolean;
  /** The caller's teams that may accept (they coach it and it is not the home team). */
  eligibleTeams: MatchTeam[];
}

export interface MatchListInput extends PagedRequest {
  teamId: string;
  status?: MatchStatus;
}

export interface MatchCreateInput {
  teamId: string;
  format: MatchFormat;
  kickoffAt: string | null;
  durationMinutes: number | null;
  venue: MatchVenue | null;
  notes: string | null;
  invitationValidityHours: number | null;
}

export interface MatchDetailsUpdateInput {
  kickoffAt: string | null;
  durationMinutes: number | null;
  venue: MatchVenue | null;
  notes: string | null;
}

export interface MatchResultInput {
  homeScore: number;
  awayScore: number;
}
