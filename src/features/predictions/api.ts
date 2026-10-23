import { SQUAD_FORGE, api } from '@/shared/api/http';
import type { ListResult, PagedResult } from '@/shared/api/types';
import type {
  MatchPredictions,
  PredictionStanding,
  ScoreForecast,
  ScorePredictionInput,
  ScorePredictionListInput,
} from './types';

const teamPredictions = (teamId: string) => `${SQUAD_FORGE}/teams/${teamId}/score-predictions`;
const matchOf = (teamId: string, matchId: string) => `${SQUAD_FORGE}/teams/${teamId}/matches/${matchId}`;

export const predictionApi = {
  list: (teamId: string, input: ScorePredictionListInput) =>
    api.get<PagedResult<MatchPredictions>>(teamPredictions(teamId), input),
  leaderboard: async (teamId: string) =>
    (await api.get<ListResult<PredictionStanding>>(`${teamPredictions(teamId)}/leaderboard`)).items,
  get: (teamId: string, matchId: string) =>
    api.get<MatchPredictions>(`${matchOf(teamId, matchId)}/score-predictions`),

  /** Creates or changes the caller's prediction, until kick-off. */
  submit: (teamId: string, matchId: string, input: ScorePredictionInput) =>
    api.put<MatchPredictions>(`${matchOf(teamId, matchId)}/score-predictions/mine`, input),
  /** Only for matches still to be played. */
  forecast: (teamId: string, matchId: string) =>
    api.get<ScoreForecast>(`${matchOf(teamId, matchId)}/forecast`),
};
