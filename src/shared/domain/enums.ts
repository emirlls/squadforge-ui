/**
 * Mirrors of the API enums (SquadForge.Domain.Shared/Enums). The API serializes enums as numbers.
 */
type ValueOf<T> = T[keyof T];

export const PlayerPosition = {
  Goalkeeper: 1,
  RightBack: 2,
  CentreBack: 3,
  LeftBack: 4,
  RightWingBack: 5,
  LeftWingBack: 6,
  DefensiveMidfielder: 7,
  CentralMidfielder: 8,
  AttackingMidfielder: 9,
  RightMidfielder: 10,
  LeftMidfielder: 11,
  RightWinger: 12,
  LeftWinger: 13,
  CentreForward: 14,
  Striker: 15,
} as const;
export type PlayerPosition = ValueOf<typeof PlayerPosition>;

export const PositionLine = { Goalkeeper: 1, Defence: 2, Midfield: 3, Attack: 4 } as const;
export type PositionLine = ValueOf<typeof PositionLine>;

export const PreferredFoot = { Right: 1, Left: 2, Both: 3 } as const;
export type PreferredFoot = ValueOf<typeof PreferredFoot>;

export const TeamRole = { Player: 1, HeadCoach: 2 } as const;
export type TeamRole = ValueOf<typeof TeamRole>;

export const SkillAttribute = {
  Pace: 1,
  Finishing: 2,
  Passing: 3,
  Dribbling: 4,
  Defending: 5,
  Physicality: 6,
  Stamina: 7,
  Goalkeeping: 8,
} as const;
export type SkillAttribute = ValueOf<typeof SkillAttribute>;

export const MatchFormat = { FiveASide: 5, SixASide: 6, SevenASide: 7, EightASide: 8, ElevenASide: 11 } as const;
export type MatchFormat = ValueOf<typeof MatchFormat>;

export const MatchStatus = {
  AwaitingOpponent: 1,
  Scheduled: 2,
  ResultPending: 3,
  Completed: 4,
  Cancelled: 5,
} as const;
export type MatchStatus = ValueOf<typeof MatchStatus>;

export const MatchSide = { Home: 1, Away: 2 } as const;
export type MatchSide = ValueOf<typeof MatchSide>;

export const MatchOutcome = { Win: 1, Draw: 2, Loss: 3 } as const;
export type MatchOutcome = ValueOf<typeof MatchOutcome>;

export const PollPurpose = { SkillAssessment: 1, MatchReview: 2 } as const;
export type PollPurpose = ValueOf<typeof PollPurpose>;

export const PollStatus = { Open: 1, Closed: 2, Cancelled: 3 } as const;
export type PollStatus = ValueOf<typeof PollStatus>;

export const PollQuestionType = { SkillRating: 1, Award: 2, PerformanceRating: 3 } as const;
export type PollQuestionType = ValueOf<typeof PollQuestionType>;

export const MatchAwardType = {
  Custom: 0,
  ManOfTheMatch: 1,
  BestGoalkeeper: 2,
  BestDefender: 3,
  BestMidfielder: 4,
  BestForward: 5,
  Fastest: 6,
  MostAmbitious: 7,
  BestTeamPlayer: 8,
  FairPlay: 9,
  GoalOfTheMatch: 10,
} as const;
export type MatchAwardType = ValueOf<typeof MatchAwardType>;

export const AttendanceAnswer = { Yes: 1, No: 2, Maybe: 3 } as const;
export type AttendanceAnswer = ValueOf<typeof AttendanceAnswer>;

export const PredictionResult = { Missed: 1, CorrectOutcome: 2, ExactScore: 3 } as const;
export type PredictionResult = ValueOf<typeof PredictionResult>;

/** An application to an open board listing; once the head coach decides, the applicant cannot change it. */
export const BoardApplicationStatus = { Pending: 1, Accepted: 2, Rejected: 3 } as const;
export type BoardApplicationStatus = ValueOf<typeof BoardApplicationStatus>;

const positionCodes: Record<PlayerPosition, string> = {
  1: 'GK',
  2: 'RB',
  3: 'CB',
  4: 'LB',
  5: 'RWB',
  6: 'LWB',
  7: 'CDM',
  8: 'CM',
  9: 'CAM',
  10: 'RM',
  11: 'LM',
  12: 'RW',
  13: 'LW',
  14: 'CF',
  15: 'ST',
};

export const getPositionCode = (position: PlayerPosition) => positionCodes[position];

export const getPositionLine = (position: PlayerPosition): PositionLine => {
  if (position === PlayerPosition.Goalkeeper) return PositionLine.Goalkeeper;
  if (position <= PlayerPosition.LeftWingBack) return PositionLine.Defence;
  if (position <= PlayerPosition.LeftMidfielder) return PositionLine.Midfield;
  return PositionLine.Attack;
};

export const allPositions = Object.values(PlayerPosition) as PlayerPosition[];
export const allPositionLines = Object.values(PositionLine) as PositionLine[];
export const allSkillAttributes = Object.values(SkillAttribute) as SkillAttribute[];
export const allMatchFormats = Object.values(MatchFormat) as MatchFormat[];
export const allAwardTypes = (Object.values(MatchAwardType) as MatchAwardType[]).filter(
  (award) => award !== MatchAwardType.Custom,
);

export const isFinishedMatch = (status: MatchStatus) =>
  status === MatchStatus.Completed || status === MatchStatus.Cancelled;
