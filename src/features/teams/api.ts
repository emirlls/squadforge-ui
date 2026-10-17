import { SQUAD_FORGE, api } from '@/shared/api/http';
import type { PagedResult } from '@/shared/api/types';
import type {
  Team,
  TeamAdminListInput,
  TeamCreateInput,
  TeamMember,
  TeamMemberUpdateInput,
  TeamProfileInput,
  TeamSummary,
} from './types';

const teams = `${SQUAD_FORGE}/teams`;

export const teamApi = {
  mine: () => api.get<TeamSummary[]>(`${teams}/mine`),
  get: (id: string) => api.get<Team>(`${teams}/${id}`),
  create: (input: TeamCreateInput) => api.post<Team>(teams, input),
  update: (id: string, input: TeamProfileInput) => api.put<Team>(`${teams}/${id}`, input),
  delete: (id: string) => api.delete(`${teams}/${id}`),

  uploadLogo: (id: string, file: File) => {
    const form = new FormData();
    form.append('file', file, file.name);
    return api.upload<Team>(`${teams}/${id}/logo`, form);
  },
  deleteLogo: (id: string) => api.delete(`${teams}/${id}/logo`),

  updateMember: (id: string, memberId: string, input: TeamMemberUpdateInput) =>
    api.put<TeamMember>(`${teams}/${id}/members/${memberId}`, input),
  removeMember: (id: string, memberId: string) => api.delete(`${teams}/${id}/members/${memberId}`),
  leave: (id: string) => api.post<void>(`${teams}/${id}/leave`),
  transferHeadCoach: (id: string, memberId: string) =>
    api.post<Team>(`${teams}/${id}/members/${memberId}/make-head-coach`),

  /** Administration: every team on the platform (SquadForge.Teams.ViewAll). */
  getAll: (input: TeamAdminListInput) => api.get<PagedResult<TeamSummary>>(`${SQUAD_FORGE}/admin/teams`, input),
};
