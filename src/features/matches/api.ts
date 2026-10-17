import { SQUAD_FORGE, api } from '@/shared/api/http';
import type { PagedResult } from '@/shared/api/types';
import type {
  Match,
  MatchCreateInput,
  MatchDetailsUpdateInput,
  MatchInvitationPreview,
  MatchListInput,
  MatchResultInput,
  MatchSummary,
} from './types';

const matches = `${SQUAD_FORGE}/matches`;

export const matchApi = {
  list: (input: MatchListInput) => api.get<PagedResult<MatchSummary>>(matches, input),
  get: (id: string) => api.get<Match>(`${matches}/${id}`),
  create: (input: MatchCreateInput) => api.post<Match>(matches, input),

  invitationPreview: (token: string) =>
    api.get<MatchInvitationPreview>(`${matches}/invitations/${encodeURIComponent(token)}`),
  acceptInvitation: (token: string, teamId: string) =>
    api.post<Match>(`${matches}/invitations/${encodeURIComponent(token)}/accept`, { teamId }),
  renewInvitation: (id: string, validityHours: number | null) =>
    api.post<Match>(`${matches}/${id}/invitation/renew`, { validityHours }),

  updateDetails: (id: string, input: MatchDetailsUpdateInput) => api.put<Match>(`${matches}/${id}/details`, input),
  submitTeamSheet: (id: string, lineupId: string) => api.put<Match>(`${matches}/${id}/team-sheet`, { lineupId }),
  submitResult: (id: string, input: MatchResultInput) => api.post<Match>(`${matches}/${id}/result`, input),
  confirmResult: (id: string) => api.post<Match>(`${matches}/${id}/result/confirm`),
  cancel: (id: string, reason: string | null) => api.post<Match>(`${matches}/${id}/cancel`, { reason }),
};
