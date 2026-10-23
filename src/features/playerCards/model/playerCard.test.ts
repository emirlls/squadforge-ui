import { describe, expect, it } from 'vitest';
import { PlayerPosition, SkillAttribute, TeamRole } from '@/shared/domain/enums';
import type { PlayerCardData, PlayerCardTeam } from '../types';
import { mainTeam, overallCardView } from './playerCard';

const team = (teamId: string, voteCount: number, shirtNumber: number | null = null): PlayerCardTeam => ({
  teamId,
  name: teamId,
  shortName: null,
  logoUrl: null,
  primaryColor: '#123456',
  role: TeamRole.Player,
  shirtNumber,
  overallRating: 6,
  voteCount,
});

const card = (overrides: Partial<PlayerCardData> = {}): PlayerCardData => ({
  displayName: 'Arda Güler',
  photoUrl: null,
  overallRating: 7.25,
  bestPosition: PlayerPosition.AttackingMidfielder,
  primaryPosition: PlayerPosition.CentralMidfielder,
  skillRatings: [{ attribute: SkillAttribute.Passing, value: 8, voteCount: 4 }],
  teams: [],
  ...overrides,
});

describe('mainTeam', () => {
  it('is the team with the most votes', () => {
    expect(mainTeam(card({ teams: [team('a', 2), team('b', 5), team('c', 3)] }))?.teamId).toBe('b');
  });

  it('keeps the first team on a tie or without votes', () => {
    expect(mainTeam(card({ teams: [team('a', 3), team('b', 3)] }))?.teamId).toBe('a');
    expect(mainTeam(card({ teams: [team('a', 0), team('b', 0)] }))?.teamId).toBe('a');
  });

  it('is null without teams', () => {
    expect(mainTeam(card())).toBeNull();
  });
});

describe('overallCardView', () => {
  it('wears the main team shirt number and no head coach badge', () => {
    const view = overallCardView(
      card({ teams: [team('a', 1, 7), { ...team('b', 4, 10), role: TeamRole.HeadCoach }] }),
    );
    expect(view).toEqual({
      displayName: 'Arda Güler',
      overallRating: 7.25,
      position: PlayerPosition.AttackingMidfielder,
      skillRatings: [{ attribute: SkillAttribute.Passing, value: 8, voteCount: 4 }],
      shirtNumber: 10,
      photoUrl: null,
      isHeadCoach: false,
    });
  });

  it('falls back to the primary position and has no shirt number without teams', () => {
    const view = overallCardView(card({ bestPosition: null }));
    expect(view.position).toBe(PlayerPosition.CentralMidfielder);
    expect(view.shirtNumber).toBeNull();
  });
});
