import { SQUAD_FORGE, api } from '@/shared/api/http';
import type { Team } from '@/features/teams/types';
import type {
  TeamInvitation,
  TeamInvitationAcceptInput,
  TeamInvitationCreateInput,
  TeamInvitationPreview,
} from './types';

export const invitationApi = {
  list: (teamId: string) => api.get<TeamInvitation[]>(`${SQUAD_FORGE}/teams/${teamId}/invitations`),
  create: (teamId: string, input: TeamInvitationCreateInput) =>
    api.post<TeamInvitation>(`${SQUAD_FORGE}/teams/${teamId}/invitations`, input),
  revoke: (teamId: string, invitationId: string) =>
    api.delete(`${SQUAD_FORGE}/teams/${teamId}/invitations/${invitationId}`),

  /** Anonymous; with a token the API also tells whether the user is already in the team. */
  preview: (token: string) =>
    api.get<TeamInvitationPreview>(`${SQUAD_FORGE}/team-invitations/${encodeURIComponent(token)}`),
  accept: (token: string, input: TeamInvitationAcceptInput) =>
    api.post<Team>(`${SQUAD_FORGE}/team-invitations/${encodeURIComponent(token)}/accept`, input),
};
