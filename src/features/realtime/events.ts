import type {
  AttendanceAnswer,
  BoardApplicationStatus,
  PollPurpose,
  PollStatus,
} from '@/shared/domain/enums';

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
  AttendancePollOpened: {
    pollId: string;
    teamId: string;
    matchId: string | null;
    title: string;
    startsAt: string;
  };
  /** Invitees added, rescheduled with its match or cancelled. */
  AttendancePollUpdated: { pollId: string; teamId: string; isCancelled: boolean };
  AttendanceResponded: { pollId: string; teamId: string; teamMemberId: string; answer: AttendanceAnswer };
  /** A member predicted or changed their prediction (home - away); only their own team is told. */
  ScorePredictionSubmitted: {
    matchId: string;
    teamId: string;
    teamMemberId: string;
    homeScore: number;
    awayScore: number;
  };
  /** The result is official and the predictions have earned their points. */
  ScorePredictionsSettled: { matchId: string; teamIds: string[] };
  /** Someone applied to (or updated their application to) a listing; the whole team is told, without details. */
  BoardApplicationSubmitted: { listingId: string; teamId: string; applicationId: string };
  /** The head coach decided on an application; only the applicant is told. */
  BoardApplicationDecided: {
    listingId: string;
    applicationId: string;
    applicantUserId: string;
    listingTitle: string;
    status: BoardApplicationStatus;
  };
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
