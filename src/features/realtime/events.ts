import type { PollPurpose, PollStatus } from '@/shared/domain/enums';

/**
 * Server-to-client hub methods (HubConstants.Methods) and their payloads (the distributed event ETOs,
 * camelCased by the SignalR JSON protocol).
 */
export interface HubEvents {
  TeamUpdated: { teamId: string; name: string; headCoachUserId: string };
  MemberJoined: { teamId: string; memberId: string; userId: string; displayName: string };
  MemberLeft: { teamId: string; memberId: string; userId: string; wasRemoved: boolean };
  LineupChanged: { teamId: string; lineupId: string; isDeleted: boolean };
  PollOpened: {
    pollId: string;
    teamId: string;
    matchId: string | null;
    purpose: PollPurpose;
    title: string;
    closesAt: string;
  };
  PollBallotSubmitted: { pollId: string; teamId: string; ballotCount: number };
  PollCandidatesAdded: { pollId: string; teamId: string; candidateMemberIds: string[] };
  PollClosed: { pollId: string; teamId: string; matchId: string | null; purpose: PollPurpose; status: PollStatus };
  MatchScheduled: { matchId: string; homeTeamId: string; awayTeamId: string; kickoffAt: string | null };
  MatchUpdated: { matchId: string; homeTeamId: string; awayTeamId: string | null; updatedByTeamId: string };
  MatchResultProposed: {
    matchId: string;
    homeTeamId: string;
    awayTeamId: string;
    proposedByTeamId: string;
    homeScore: number;
    awayScore: number;
  };
  MatchCompleted: { matchId: string; homeTeamId: string; awayTeamId: string; homeScore: number; awayScore: number };
  MatchCancelled: {
    matchId: string;
    homeTeamId: string;
    awayTeamId: string | null;
    cancelledByTeamId: string;
    reason: string | null;
  };
}

export type HubEventName = keyof HubEvents;

/** Client-to-server hub methods. */
export const HubMethods = {
  joinTeam: 'JoinTeam',
  leaveTeam: 'LeaveTeam',
} as const;

export type RealtimeStatus = 'idle' | 'connecting' | 'connected' | 'reconnecting' | 'disconnected';
