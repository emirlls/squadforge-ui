import { describe, expect, it } from 'vitest';
import type { TeamMember } from '@/features/teams/types';
import { PollPurpose, PollStatus, TeamRole } from '@/shared/domain/enums';
import type { Poll } from '../types';
import { addableMembers, candidatesToRevisit } from './candidates';

const OPENED_AT = '2026-10-20T18:00:00Z';
const BEFORE = '2026-09-01T10:00:00Z';
const AFTER = '2026-10-21T09:30:00Z';

const member = (id: string, joinedAt: string): TeamMember => ({
  id,
  userId: `user-${id}`,
  displayName: id,
  role: TeamRole.Player,
  shirtNumber: null,
  primaryPosition: null,
  secondaryPosition: null,
  preferredFoot: null,
  joinedAt,
  overallRating: 6,
  bestPosition: null,
  skillRatings: [],
  photoUrl: null,
});

const poll = (candidateIds: string[], overrides: Partial<Poll> = {}): Poll => ({
  id: 'poll',
  teamId: 'team',
  matchId: null,
  purpose: PollPurpose.SkillAssessment,
  title: 'Test',
  description: null,
  status: PollStatus.Open,
  closesAt: '2026-10-25T18:00:00Z',
  closedAt: null,
  restrictVotingToCandidates: false,
  ballotCount: 0,
  canVote: true,
  questions: [],
  candidates: candidateIds.map((id) => ({ teamMemberId: id, displayName: id, shirtNumber: null })),
  myAnswers: [],
  creationTime: OPENED_AT,
  ...overrides,
});

const members = [member('ali', BEFORE), member('new1', AFTER), member('can', BEFORE), member('new2', AFTER)];

describe('addableMembers', () => {
  it('lists members who are not candidates yet, newcomers first and in squad order', () => {
    const result = addableMembers(poll(['ali']), members);
    expect(result.map((a) => [a.member.id, a.isNewcomer])).toEqual([
      ['new1', true],
      ['new2', true],
      ['can', false],
    ]);
  });

  it('is empty when every member is already a candidate', () => {
    expect(addableMembers(poll(['ali', 'new1', 'can', 'new2']), members)).toEqual([]);
  });
});

describe('candidatesToRevisit', () => {
  const answer = (candidateMemberId: string) => ({ questionId: 'q', candidateMemberId, score: 7 });

  it('is empty before the first ballot', () => {
    expect(candidatesToRevisit(poll(['ali', 'new1']), members, 'can')).toEqual([]);
  });

  it('returns newcomer candidates the ballot does not mention, never the voter', () => {
    const voted = poll(['ali', 'can', 'new1', 'new2'], { myAnswers: [answer('ali'), answer('new2')] });
    expect(candidatesToRevisit(voted, members, 'can').map((c) => c.teamMemberId)).toEqual(['new1']);
    expect(candidatesToRevisit(voted, members, 'new1')).toEqual([]);
  });
});
