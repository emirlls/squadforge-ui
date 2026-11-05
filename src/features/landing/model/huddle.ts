/**
 * The landing hero's story: replies to "who's in?" pile up in a group chat, then the avatars run onto the pitch as a
 * 7-a-side 2-3-1 and pass the ball into the net. Names and ratings match the demo team in the screenshots.
 */

export type HuddleMessageKey = 'emre' | 'burak' | 'kerem' | 'mert' | 'deniz' | 'emir' | 'can' | 'ozan';

/** A point on the stage in percent of its width and height. */
export type StagePoint = readonly [x: number, y: number];

export interface HuddlePlayer {
  key: HuddleMessageKey;
  name: string;
  initials: string;
  /** Chat avatar and sender name colour. */
  color: string;
  number: number;
  /** Position code under the shirt on the pitch. */
  code: string;
  rating: number;
  /** Where the player stands on the pitch; null for the one who can't make it this week. */
  spot: StagePoint | null;
  captain?: boolean;
}

/** In the order they reply. */
export const huddlePlayers: readonly HuddlePlayer[] = [
  {
    key: 'emre',
    name: 'Emre',
    initials: 'EA',
    color: '#ec4899',
    number: 8,
    code: 'CM',
    rating: 7.2,
    spot: [50, 50],
    captain: true,
  },
  {
    key: 'burak',
    name: 'Burak',
    initials: 'BK',
    color: '#0ea5e9',
    number: 1,
    code: 'GK',
    rating: 8.4,
    spot: [50, 86],
  },
  {
    key: 'kerem',
    name: 'Kerem',
    initials: 'KŞ',
    color: '#14b8a6',
    number: 11,
    code: 'LM',
    rating: 7.8,
    spot: [17, 46],
  },
  {
    key: 'mert',
    name: 'Mert',
    initials: 'MD',
    color: '#10b981',
    number: 4,
    code: 'CB',
    rating: 7.4,
    spot: [31, 69],
  },
  {
    key: 'deniz',
    name: 'Deniz',
    initials: 'DA',
    color: '#8b5cf6',
    number: 10,
    code: 'CAM',
    rating: 8.1,
    spot: null,
  },
  {
    key: 'emir',
    name: 'Emir',
    initials: 'EL',
    color: '#f43f5e',
    number: 9,
    code: 'ST',
    rating: 8.3,
    spot: [50, 20],
  },
  {
    key: 'can',
    name: 'Can',
    initials: 'CY',
    color: '#22c55e',
    number: 5,
    code: 'CB',
    rating: 7.5,
    spot: [69, 69],
  },
  {
    key: 'ozan',
    name: 'Ozan',
    initials: 'OÇ',
    color: '#f59e0b',
    number: 7,
    code: 'RM',
    rating: 7.5,
    spot: [83, 46],
  },
];

/** The average rating of the seven on the pitch, shown as the team strength (7.7, like the lineup screenshot). */
export const huddleStrength = (() => {
  const starters = huddlePlayers.filter((player) => player.spot);
  return starters.reduce((sum, player) => sum + player.rating, 0) / starters.length;
})();

/** Chat rows: the avatar's centre, below the group header. */
export const chatPoint = (index: number): StagePoint => [8, 19.5 + index * 10.2];

/**
 * Stages: 0 is the empty chat, 1-8 add the replies one by one, then SquadForge sorts them out, the players run
 * onto the pitch, and finally the match chips show up and the ball starts moving.
 */
export const HuddleStage = { Sorting: 9, Pitch: 10, Live: 11 } as const;
export const HUDDLE_FINAL_STAGE = HuddleStage.Live;

/** How long a stage stays on screen before the next one, in milliseconds. */
export const huddleStageDuration = (stage: number) => {
  if (stage === 0) return 500;
  if (stage < huddlePlayers.length) return 620;
  if (stage === huddlePlayers.length) return 700;
  if (stage === HuddleStage.Sorting) return 1300;
  return 1200;
};

/** The passing move, keeper to striker, and the goal it ends in. */
export const passingRoute: readonly HuddleMessageKey[] = ['burak', 'mert', 'kerem', 'emre', 'ozan', 'emir'];
export const GOAL_POINT: StagePoint = [50, 2.5];
export const PASSING_MOVE_MS = 8000;

const HOLD = 0.06;
const PASS = 0.09;
const SHOT = 0.06;

/** The ball sits at the player's feet: below and right of the shirt. */
const feet = ([x, y]: StagePoint): StagePoint => [x + 3.2, y + 4.2];

const spotOf = (key: HuddleMessageKey) => {
  const spot = huddlePlayers.find((player) => player.key === key)?.spot;
  if (!spot) throw new Error(`${key} is not on the pitch`);
  return spot;
};

export const passingRouteSpots = () => passingRoute.map(spotOf);

/**
 * Web Animations keyframes for one loop of the move: the ball waits at each player's feet, rolls to the next, is
 * shot into the goal and fades out; the goal text flashes as it goes in.
 */
export const passingMoveKeyframes = () => {
  const ball: Keyframe[] = [];
  const at = (offset: number, [x, y]: StagePoint, opacity = 1, easing = 'cubic-bezier(0.45, 0, 0.25, 1)') =>
    ball.push({ offset, left: `${x}%`, top: `${y}%`, opacity, easing });

  let time = 0;
  passingRouteSpots().forEach((spot, index) => {
    if (index > 0) time += PASS;
    at(time, feet(spot));
    time += HOLD;
    at(time, feet(spot));
  });
  time += SHOT;
  const scored = time;
  at(scored, GOAL_POINT);
  at(scored + 0.08, GOAL_POINT, 0);
  at(1, feet(passingRouteSpots()[0]), 0);

  const goal: Keyframe[] = [
    { offset: 0, opacity: 0, transform: 'translateX(-50%) scale(0.6)' },
    { offset: scored - 0.01, opacity: 0, transform: 'translateX(-50%) scale(0.6)' },
    { offset: scored + 0.02, opacity: 1, transform: 'translateX(-50%) scale(1)' },
    { offset: scored + 0.08, opacity: 1, transform: 'translateX(-50%) scale(1)' },
    { offset: Math.min(scored + 0.12, 1), opacity: 0, transform: 'translateX(-50%) scale(1.15)' },
  ];
  return { ball, goal };
};
