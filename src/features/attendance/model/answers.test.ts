import { describe, expect, it } from 'vitest';
import type { TeamMember } from '@/features/teams/types';
import { AttendanceAnswer, TeamRole } from '@/shared/domain/enums';
import type { AttendanceMember, AttendancePoll } from '../types';
import {
  answerKeyOf,
  answerSegments,
  currentPoll,
  groupMembersByAnswer,
  uninvitedMembers,
  withMemberAnswer,
  withMyAnswer,
} from './answers';

const { Yes, No, Maybe } = AttendanceAnswer;

const asked = (
  id: string,
  answer: AttendanceAnswer | null = null,
  answeredAt: string | null = null,
): AttendanceMember => ({
  teamMemberId: id,
  displayName: id,
  shirtNumber: null,
  answer,
  answeredAt,
});

const poll = (overrides: Partial<AttendancePoll> = {}): AttendancePoll => ({
  id: 'poll',
  teamId: 'team',
  matchId: null,
  title: 'Kim geliyor?',
  description: null,
  startsAt: '2026-10-25T18:00:00Z',
  isForWholeTeam: false,
  isCancelled: false,
  canRespond: true,
  myAnswer: null,
  counts: { yes: 1, no: 0, maybe: 0, noAnswer: 1 },
  members: [asked('ali', Yes, '2026-10-23T09:00:00Z'), asked('me')],
  creationTime: '2026-10-22T18:00:00Z',
  ...overrides,
});

const member = (id: string): TeamMember => ({
  id,
  userId: `user-${id}`,
  displayName: id,
  role: TeamRole.Player,
  shirtNumber: null,
  primaryPosition: null,
  secondaryPosition: null,
  preferredFoot: null,
  joinedAt: '2026-09-01T10:00:00Z',
  overallRating: 6,
  bestPosition: null,
  skillRatings: [],
  photoUrl: null,
});

describe('answerKeyOf', () => {
  it('maps each answer to its count, and no answer to noAnswer', () => {
    expect([Yes, Maybe, No, null].map(answerKeyOf)).toEqual(['yes', 'maybe', 'no', 'noAnswer']);
  });
});

describe('groupMembersByAnswer', () => {
  it('groups in display order, earliest answer first and the unanswered by name', () => {
    const groups = groupMembersByAnswer([
      asked('zeki'),
      asked('can', Yes, '2026-10-23T10:00:00Z'),
      asked('ali', Yes, '2026-10-23T08:00:00Z'),
      asked('baran', No, '2026-10-23T09:00:00Z'),
      asked('deniz', Maybe, '2026-10-23T11:00:00Z'),
      asked('ece'),
    ]);
    expect(groups.map((g) => [g.key, g.members.map((m) => m.teamMemberId)])).toEqual([
      ['yes', ['ali', 'can']],
      ['maybe', ['deniz']],
      ['no', ['baran']],
      ['noAnswer', ['ece', 'zeki']],
    ]);
  });

  it('keeps empty groups so the shape stays the same', () => {
    expect(groupMembersByAnswer([]).map((g) => g.members.length)).toEqual([0, 0, 0, 0]);
  });
});

describe('answerSegments', () => {
  it('gives each count its share of everyone asked, in display order', () => {
    const segments = answerSegments({ yes: 5, no: 2, maybe: 1, noAnswer: 2 });
    expect(segments.map((s) => [s.key, s.count, s.percent])).toEqual([
      ['yes', 5, 50],
      ['maybe', 1, 10],
      ['no', 2, 20],
      ['noAnswer', 2, 20],
    ]);
    expect(segments.reduce((sum, s) => sum + s.percent, 0)).toBe(100);
  });

  it('is all zero while nobody is asked', () => {
    expect(answerSegments({ yes: 0, no: 0, maybe: 0, noAnswer: 0 }).every((s) => s.percent === 0)).toBe(true);
  });
});

describe('withMyAnswer / withMemberAnswer', () => {
  it('moves the caller from no answer to the new answer', () => {
    const updated = withMyAnswer(poll(), Maybe);
    expect(updated.myAnswer).toBe(Maybe);
    expect(updated.counts).toEqual({ yes: 1, no: 0, maybe: 1, noAnswer: 0 });
  });

  it('moves a changed answer between counts and leaves an unchanged one alone', () => {
    const answered = poll({ myAnswer: Yes, counts: { yes: 2, no: 0, maybe: 0, noAnswer: 0 } });
    expect(withMyAnswer(answered, No).counts).toEqual({ yes: 1, no: 1, maybe: 0, noAnswer: 0 });
    expect(withMyAnswer(answered, Yes)).toBe(answered);
  });

  it('updates the caller’s row only', () => {
    const updated = withMemberAnswer(poll(), 'me', No, '2026-10-23T12:00:00Z');
    expect(updated.members).toEqual([
      asked('ali', Yes, '2026-10-23T09:00:00Z'),
      asked('me', No, '2026-10-23T12:00:00Z'),
    ]);
    expect(updated.counts).toEqual({ yes: 1, no: 1, maybe: 0, noAnswer: 0 });
  });
});

describe('uninvitedMembers', () => {
  it('lists the team members the poll does not ask yet, in squad order', () => {
    const squad = [member('ali'), member('new'), member('me'), member('can')];
    expect(uninvitedMembers(poll(), squad).map((m) => m.id)).toEqual(['new', 'can']);
  });
});

describe('currentPoll', () => {
  it('picks the newest poll that is not cancelled', () => {
    const polls = [
      { id: 'c', isCancelled: true },
      { id: 'b', isCancelled: false },
      { id: 'a', isCancelled: false },
    ];
    expect(currentPoll(polls)?.id).toBe('b');
    expect(currentPoll([{ id: 'c', isCancelled: true }])).toBeNull();
  });
});
