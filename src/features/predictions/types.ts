import type { MatchResultInput, MatchSummary } from '@/features/matches/types';
import type { PagedRequest } from '@/shared/api/types';
import type { MatchSide, PredictionResult } from '@/shared/domain/enums';

/** A member's predicted score. Scores are always home - away of the match. */
export interface ScorePrediction {
  teamMemberId: string;
  displayName: string;
  shirtNumber: number | null;
  homeScore: number;
  awayScore: number;
  /** Null until the result is official. */
  result: PredictionResult | null;
  points: number | null;
  predictedAt: string;
}

/** A match with the team's predictions; the rival team's predictions are never included. */
export interface MatchPredictions {
  match: MatchSummary;
  teamId: string;
  /** Where the team plays: which of home and away is "us". */
  side: MatchSide;
  /** Predictions are still accepted: from the opponent's acceptance until kick-off (or the score report). */
  isOpen: boolean;
  myPrediction: ScorePrediction | null;
  /** Points first, then the earliest prediction. */
  predictions: ScorePrediction[];
}

/** A current member with at least one settled prediction; ties share a rank. */
export interface PredictionStanding {
  rank: number;
  teamMemberId: string;
  displayName: string;
  shirtNumber: number | null;
  points: number;
  predictions: number;
  exactScores: number;
  correctOutcomes: number;
}

/** The computer's prediction from both teams' form, squad ratings and earlier meetings. */
export interface ScoreForecast {
  /** The most likely score of the most likely outcome, home - away. */
  homeScore: number;
  awayScore: number;
  expectedHomeGoals: number;
  expectedAwayGoals: number;
  /** 0-1, together about 1. */
  homeWinProbability: number;
  drawProbability: number;
  awayWinProbability: number;
  homeMatchesConsidered: number;
  awayMatchesConsidered: number;
  headToHeadMatchesConsidered: number;
}

export interface ScorePredictionListInput extends PagedRequest {
  /** false: scheduled and awaiting the score confirmation, soonest first; true: completed, latest first. */
  finished: boolean;
}

/** The predicted score, home - away (0-99 each). */
export type ScorePredictionInput = MatchResultInput;
