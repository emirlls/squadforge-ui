import { SQUAD_FORGE, api } from '@/shared/api/http';
import type {
  Lineup,
  LineupCreateInput,
  LineupSuggestion,
  LineupSuggestionRequest,
  LineupSummary,
  LineupUpdateInput,
} from './types';

const lineups = (teamId: string) => `${SQUAD_FORGE}/teams/${teamId}/lineups`;

export const lineupApi = {
  list: (teamId: string) => api.get<LineupSummary[]>(lineups(teamId)),
  get: (teamId: string, lineupId: string) => api.get<Lineup>(`${lineups(teamId)}/${lineupId}`),
  create: (teamId: string, input: LineupCreateInput) => api.post<Lineup>(lineups(teamId), input),
  update: (teamId: string, lineupId: string, input: LineupUpdateInput) =>
    api.put<Lineup>(`${lineups(teamId)}/${lineupId}`, input),
  assignSlot: (teamId: string, lineupId: string, slotIndex: number, teamMemberId: string | null) =>
    api.put<Lineup>(`${lineups(teamId)}/${lineupId}/slots/${slotIndex}`, { teamMemberId }),
  delete: (teamId: string, lineupId: string) => api.delete(`${lineups(teamId)}/${lineupId}`),
  suggest: (teamId: string, input: LineupSuggestionRequest) =>
    api.post<LineupSuggestion>(`${lineups(teamId)}/suggestions`, input),
};
