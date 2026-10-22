import type { TeamMember } from '@/features/teams/types';
import { parseApiDate } from '@/shared/lib/datetime';
import type { Poll } from '../types';

/**
 * A poll's candidates are fixed when it opens, so players who join the team later cannot be voted for until the
 * head coach adds them.
 */
const joinedAfterOpening = (member: TeamMember, poll: Poll) =>
  (parseApiDate(member.joinedAt)?.getTime() ?? 0) > (parseApiDate(poll.creationTime)?.getTime() ?? 0);

export interface AddableMember {
  member: TeamMember;
  /** Joined the team after the poll opened. */
  isNewcomer: boolean;
}

/** Team members who are not candidates yet: newcomers first, squad order otherwise. */
export const addableMembers = (poll: Poll, members: TeamMember[]): AddableMember[] => {
  const candidateIds = new Set(poll.candidates.map((c) => c.teamMemberId));
  return members
    .filter((member) => !candidateIds.has(member.id))
    .map((member) => ({ member, isNewcomer: joinedAfterOpening(member, poll) }))
    .sort((a, b) => Number(b.isNewcomer) - Number(a.isNewcomer));
};

/**
 * Candidates added after the poll opened that the voter's ballot does not mention yet (never the voter). Empty
 * until the first ballot: a fresh ballot shows every candidate anyway.
 */
export const candidatesToRevisit = (poll: Poll, members: TeamMember[], myMemberId: string | null) => {
  if (poll.myAnswers.length === 0) return [];
  const answered = new Set(poll.myAnswers.map((a) => a.candidateMemberId));
  const newcomers = new Set(members.filter((m) => joinedAfterOpening(m, poll)).map((m) => m.id));
  return poll.candidates.filter(
    (c) => c.teamMemberId !== myMemberId && newcomers.has(c.teamMemberId) && !answered.has(c.teamMemberId),
  );
};
