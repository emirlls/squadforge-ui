import { SQUAD_FORGE, api } from '@/shared/api/http';
import type { PagedResult } from '@/shared/api/types';
import type { AttendanceAnswer } from '@/shared/domain/enums';
import type {
  AttendancePoll,
  AttendancePollCreateInput,
  AttendancePollListInput,
  AttendancePollSummary,
} from './types';

const polls = `${SQUAD_FORGE}/attendance-polls`;
const teamPolls = (teamId: string) => `${SQUAD_FORGE}/teams/${teamId}/attendance-polls`;

export const attendanceApi = {
  list: (teamId: string, input: AttendancePollListInput) =>
    api.get<PagedResult<AttendancePollSummary>>(teamPolls(teamId), input),
  get: (pollId: string) => api.get<AttendancePoll>(`${polls}/${pollId}`),
  create: (teamId: string, input: AttendancePollCreateInput) =>
    api.post<AttendancePoll>(teamPolls(teamId), input),

  /** Creates or changes the caller's answer, until the start time. */
  respond: (pollId: string, answer: AttendanceAnswer) =>
    api.put<AttendancePoll>(`${polls}/${pollId}/response`, { answer }),
  /** Members already asked are skipped; a no-op for whole-team polls. */
  addInvitees: (pollId: string, memberIds: string[]) =>
    api.post<AttendancePoll>(`${polls}/${pollId}/invitees`, { memberIds }),
  cancel: (pollId: string) => api.post<void>(`${polls}/${pollId}/cancel`),
};
