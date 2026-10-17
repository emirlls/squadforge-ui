import { SQUAD_FORGE, api } from '@/shared/api/http';
import type { MatchStatistics, TeamStatistics } from './types';

export const statisticsApi = {
  team: (teamId: string) => api.get<TeamStatistics>(`${SQUAD_FORGE}/teams/${teamId}/statistics`),
  match: (matchId: string) => api.get<MatchStatistics>(`${SQUAD_FORGE}/matches/${matchId}/statistics`),
};
