import type { PagedRequest } from '@/shared/api/types';
import type { AttendanceAnswer } from '@/shared/domain/enums';

export interface AttendanceCounts {
  yes: number;
  no: number;
  maybe: number;
  /** Asked members who have not answered yet. */
  noAnswer: number;
}

export interface AttendanceMember {
  teamMemberId: string;
  displayName: string;
  shirtNumber: number | null;
  answer: AttendanceAnswer | null;
  answeredAt: string | null;
}

export interface AttendancePoll {
  id: string;
  teamId: string;
  matchId: string | null;
  title: string;
  description: string | null;
  /** The match kick-off for match polls; answers are accepted until then. */
  startsAt: string;
  /** Whole-team polls ask players who join later as well. */
  isForWholeTeam: boolean;
  isCancelled: boolean;
  /** The caller is asked and answers are still accepted. */
  canRespond: boolean;
  myAnswer: AttendanceAnswer | null;
  counts: AttendanceCounts;
  /** Every asked current member; the whole team sees who answered what. */
  members: AttendanceMember[];
  creationTime: string;
}

export interface AttendancePollSummary {
  id: string;
  teamId: string;
  matchId: string | null;
  title: string;
  startsAt: string;
  isCancelled: boolean;
  canRespond: boolean;
  myAnswer: AttendanceAnswer | null;
  counts: AttendanceCounts;
  creationTime: string;
}

export interface AttendancePollListInput extends PagedRequest {
  /** true: not started nor cancelled, soonest first; false: started or cancelled, latest first. */
  upcoming?: boolean;
  matchId?: string;
}

export interface AttendancePollCreateInput {
  title: string;
  description: string | null;
  matchId: string | null;
  /** Required without a match or when the match has no kick-off time (the kick-off wins otherwise). */
  startsAt: string | null;
  /** Team member ids; null asks the whole team. */
  inviteeMemberIds: string[] | null;
}
