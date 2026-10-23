import type { TeamMember } from '@/features/teams/types';
import { AttendanceAnswer } from '@/shared/domain/enums';
import { parseApiDate } from '@/shared/lib/datetime';
import type { AttendanceCounts, AttendanceMember, AttendancePoll, AttendancePollSummary } from '../types';

/** Where a member stands in a poll: one of the answers, or not answered yet. */
export type AnswerKey = keyof AttendanceCounts;

/** Display order everywhere: Var, Belki, Yok, Cevapsız. */
export const answerKeys: AnswerKey[] = ['yes', 'maybe', 'no', 'noAnswer'];

/** The answers a member can give, in display order. */
export const answerChoices: AttendanceAnswer[] = [
  AttendanceAnswer.Yes,
  AttendanceAnswer.Maybe,
  AttendanceAnswer.No,
];

const keyByAnswer: Record<AttendanceAnswer, AnswerKey> = {
  [AttendanceAnswer.Yes]: 'yes',
  [AttendanceAnswer.No]: 'no',
  [AttendanceAnswer.Maybe]: 'maybe',
};

export const answerKeyOf = (answer: AttendanceAnswer | null): AnswerKey =>
  answer == null ? 'noAnswer' : keyByAnswer[answer];

export interface AnswerSegment {
  key: AnswerKey;
  count: number;
  /** Share of everyone asked, 0-100. */
  percent: number;
}

/** The counts in display order with their share of everyone asked (all zero while nobody is asked). */
export const answerSegments = (counts: AttendanceCounts): AnswerSegment[] => {
  const total = answerKeys.reduce((sum, key) => sum + counts[key], 0);
  return answerKeys.map((key) => ({
    key,
    count: counts[key],
    percent: total ? (counts[key] / total) * 100 : 0,
  }));
};

export interface AnswerGroup {
  key: AnswerKey;
  members: AttendanceMember[];
}

const answeredTime = (member: AttendanceMember) => parseApiDate(member.answeredAt)?.getTime() ?? 0;

/** Members by answer in display order: the earliest answer leads its group, the unanswered are sorted by name. */
export const groupMembersByAnswer = (members: AttendanceMember[]): AnswerGroup[] =>
  answerKeys.map((key) => ({
    key,
    members: members
      .filter((member) => answerKeyOf(member.answer) === key)
      .sort(
        (a, b) =>
          (key === 'noAnswer' ? 0 : answeredTime(a) - answeredTime(b)) ||
          a.displayName.localeCompare(b.displayName),
      ),
  }));

/** Moves one member from the count of their previous answer to the new one. */
const recount = (
  counts: AttendanceCounts,
  from: AttendanceAnswer | null,
  to: AttendanceAnswer,
): AttendanceCounts => {
  const next = { ...counts };
  next[answerKeyOf(from)] = Math.max(0, next[answerKeyOf(from)] - 1);
  next[answerKeyOf(to)] += 1;
  return next;
};

/** The poll as it will look once the caller's answer is saved (optimistic update). */
export const withMyAnswer = <T extends AttendancePoll | AttendancePollSummary>(
  poll: T,
  answer: AttendanceAnswer,
): T =>
  poll.myAnswer === answer
    ? poll
    : { ...poll, myAnswer: answer, counts: recount(poll.counts, poll.myAnswer, answer) };

/** Like withMyAnswer, and moves the caller's row in the member list too. */
export const withMemberAnswer = (
  poll: AttendancePoll,
  memberId: string | null,
  answer: AttendanceAnswer,
  answeredAt: string,
): AttendancePoll => ({
  ...withMyAnswer(poll, answer),
  members: poll.members.map((member) =>
    member.teamMemberId === memberId ? { ...member, answer, answeredAt } : member,
  ),
});

/** Team members a selected-players poll does not ask yet, in squad order. */
export const uninvitedMembers = (poll: AttendancePoll, members: TeamMember[]) => {
  const asked = new Set(poll.members.map((member) => member.teamMemberId));
  return members.filter((member) => !asked.has(member.id));
};

/** The poll a match shows (lists are latest first): the newest one not cancelled, if any. */
export const currentPoll = <T extends { isCancelled: boolean }>(polls: T[]): T | null =>
  polls.find((poll) => !poll.isCancelled) ?? null;
