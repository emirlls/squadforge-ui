import { describe, expect, it } from 'vitest';
import { GOAL_POINT, huddlePlayers, huddleStrength, passingMoveKeyframes, passingRouteSpots } from './huddle';

describe('huddle', () => {
  it('puts seven players on the pitch, one per spot', () => {
    const spots = huddlePlayers.flatMap((player) => (player.spot ? [player.spot.join()] : []));
    expect(spots).toHaveLength(7);
    expect(new Set(spots).size).toBe(7);
  });

  it('shows the same team strength as the lineup screenshot', () => {
    expect(huddleStrength.toFixed(1)).toBe('7.7');
  });

  it('builds a passing move that stays in order and ends in the goal', () => {
    const { ball, goal } = passingMoveKeyframes();
    const offsets = ball.map((frame) => frame.offset as number);
    expect(offsets[0]).toBe(0);
    expect(offsets.at(-1)).toBe(1);
    expect([...offsets].sort((a, b) => a - b)).toEqual(offsets);
    expect(
      ball.some((frame) => frame.left === `${GOAL_POINT[0]}%` && frame.top === `${GOAL_POINT[1]}%`),
    ).toBe(true);
    expect(passingRouteSpots()).toHaveLength(6);

    const goalOffsets = goal.map((frame) => frame.offset as number);
    expect([...goalOffsets].sort((a, b) => a - b)).toEqual(goalOffsets);
    expect(goalOffsets.every((offset) => offset >= 0 && offset <= 1)).toBe(true);
  });
});
