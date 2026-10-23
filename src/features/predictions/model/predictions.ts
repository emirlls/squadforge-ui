import type { PagedResult } from '@/shared/api/types';
import { MatchOutcome, MatchSide, MatchStatus, PredictionResult } from '@/shared/domain/enums';
import { parseApiDate } from '@/shared/lib/datetime';
import type { MatchPredictions, ScorePrediction, ScorePredictionInput } from '../types';

/** ScorePredictionConstants */
export const EXACT_SCORE_POINTS = 3;
export const CORRECT_OUTCOME_POINTS = 1;

const predictedStatuses: MatchStatus[] = [
  MatchStatus.Scheduled,
  MatchStatus.ResultPending,
  MatchStatus.Completed,
];

/** Matches the team can have predictions for: from the opponent's acceptance on, unless cancelled. */
export const hasPredictions = (status: MatchStatus) => predictedStatuses.includes(status);

/** Whether the caller can still predict: the server said so and the kick-off has not passed since it answered. */
export const isAcceptingPredictions = (item: Pick<MatchPredictions, 'isOpen' | 'match'>, now: number) => {
  if (!item.isOpen) return false;
  const kickoff = parseApiDate(item.match.kickoffAt)?.getTime();
  return kickoff == null || kickoff > now;
};

/** A home - away score from the team's point of view. */
export const fromOurSide = (side: MatchSide, score: ScorePredictionInput) =>
  side === MatchSide.Home
    ? { ours: score.homeScore, theirs: score.awayScore }
    : { ours: score.awayScore, theirs: score.homeScore };

/** What a score would mean for the team. */
export const outcomeFor = (side: MatchSide, score: ScorePredictionInput): MatchOutcome => {
  const { ours, theirs } = fromOurSide(side, score);
  if (ours > theirs) return MatchOutcome.Win;
  return ours === theirs ? MatchOutcome.Draw : MatchOutcome.Loss;
};

/** The score the steppers start from: the saved prediction, or 0 - 0. */
export const scoreOf = (prediction: ScorePrediction | null): ScorePredictionInput => ({
  homeScore: prediction?.homeScore ?? 0,
  awayScore: prediction?.awayScore ?? 0,
});

/** Saving would change nothing: the caller already predicted exactly this score. */
export const isSavedScore = (score: ScorePredictionInput, saved: ScorePrediction | null) =>
  !!saved && saved.homeScore === score.homeScore && saved.awayScore === score.awayScore;

export type PointsKind = 'exact' | 'outcome' | 'missed';

const kindByResult: Record<PredictionResult, PointsKind> = {
  [PredictionResult.ExactScore]: 'exact',
  [PredictionResult.CorrectOutcome]: 'outcome',
  [PredictionResult.Missed]: 'missed',
};

/** Which points pill a settled prediction gets. */
export const pointsKindOf = (result: PredictionResult): PointsKind => kindByResult[result];

/** How many teammates (everyone but the caller) predicted the match. */
export const teammatePredictionCount = (
  item: Pick<MatchPredictions, 'predictions'>,
  myMemberId: string | null,
) => item.predictions.filter((prediction) => prediction.teamMemberId !== myMemberId).length;

/** A list page with one match's predictions replaced by the fresher copy the API returned. */
export const withMatchPredictions = (
  page: PagedResult<MatchPredictions>,
  item: MatchPredictions,
): PagedResult<MatchPredictions> => ({
  ...page,
  items: page.items.map((current) => (current.match.id === item.match.id ? item : current)),
});

export type Medal = 'gold' | 'silver' | 'bronze';

const podium: Medal[] = ['gold', 'silver', 'bronze'];

/** Ranks 1-3 get a medal (shared ranks share it); the rest none. */
export const medalOf = (rank: number): Medal | null => podium[rank - 1] ?? null;
