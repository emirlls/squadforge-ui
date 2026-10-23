import { describe, expect, it } from 'vitest';
import { PlayerPosition, PreferredFoot, SkillAttribute, TeamRole } from '@/shared/domain/enums';
import type { TeamMember } from '../types';
import { hasSkillVotes, memberCardView } from './playerCard';

const member = (overrides: Partial<TeamMember> = {}): TeamMember => ({
  id: 'member',
  userId: 'user',
  displayName: 'Arda',
  role: TeamRole.Player,
  shirtNumber: 10,
  primaryPosition: PlayerPosition.CentralMidfielder,
  secondaryPosition: null,
  preferredFoot: PreferredFoot.Left,
  joinedAt: '2026-10-01T12:00:00Z',
  overallRating: 7.4,
  bestPosition: PlayerPosition.AttackingMidfielder,
  skillRatings: [{ attribute: SkillAttribute.Pace, value: 7, voteCount: 3 }],
  photoUrl: 'https://cdn.example/photo.webp',
  ...overrides,
});

describe('memberCardView', () => {
  it('shows the best position, else the own pick', () => {
    expect(memberCardView(member()).position).toBe(PlayerPosition.AttackingMidfielder);
    expect(memberCardView(member({ bestPosition: null })).position).toBe(PlayerPosition.CentralMidfielder);
  });

  it('carries the card details and the head coach badge', () => {
    expect(memberCardView(member({ role: TeamRole.HeadCoach }))).toEqual({
      displayName: 'Arda',
      overallRating: 7.4,
      position: PlayerPosition.AttackingMidfielder,
      skillRatings: [{ attribute: SkillAttribute.Pace, value: 7, voteCount: 3 }],
      shirtNumber: 10,
      photoUrl: 'https://cdn.example/photo.webp',
      isHeadCoach: true,
    });
    expect(memberCardView(member()).isHeadCoach).toBe(false);
  });
});

describe('hasSkillVotes', () => {
  it('needs at least one vote', () => {
    expect(hasSkillVotes([{ attribute: SkillAttribute.Pace, value: 5, voteCount: 0 }])).toBe(false);
    expect(hasSkillVotes([])).toBe(false);
    expect(hasSkillVotes([{ attribute: SkillAttribute.Pace, value: 6, voteCount: 1 }])).toBe(true);
  });
});
