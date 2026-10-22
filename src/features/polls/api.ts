import { SQUAD_FORGE, api } from '@/shared/api/http';
import type { PagedResult } from '@/shared/api/types';
import type {
  MatchReviewPollCreateInput,
  Poll,
  PollAnswer,
  PollListInput,
  PollResult,
  PollSummary,
  SkillAssessmentPollCreateInput,
} from './types';

const polls = `${SQUAD_FORGE}/polls`;

export const pollApi = {
  list: (teamId: string, input: PollListInput) =>
    api.get<PagedResult<PollSummary>>(`${SQUAD_FORGE}/teams/${teamId}/polls`, input),
  get: (pollId: string) => api.get<Poll>(`${polls}/${pollId}`),
  results: (pollId: string) => api.get<PollResult>(`${polls}/${pollId}/results`),

  createSkillAssessment: (teamId: string, input: SkillAssessmentPollCreateInput) =>
    api.post<Poll>(`${SQUAD_FORGE}/teams/${teamId}/polls/skill-assessments`, input),
  /** The poll belongs to the caller's side of the match. */
  createMatchReview: (matchId: string, input: MatchReviewPollCreateInput) =>
    api.post<Poll>(`${SQUAD_FORGE}/matches/${matchId}/polls`, input),

  submitBallot: (pollId: string, answers: PollAnswer[]) => api.put<Poll>(`${polls}/${pollId}/ballot`, { answers }),
  extendDeadline: (pollId: string, closesAt: string) => api.put<Poll>(`${polls}/${pollId}/deadline`, { closesAt }),
  /** Members already in the poll are skipped. */
  addCandidates: (pollId: string, memberIds: string[]) =>
    api.post<Poll>(`${polls}/${pollId}/candidates`, { memberIds }),
  close: (pollId: string) => api.post<PollResult>(`${polls}/${pollId}/close`),
  cancel: (pollId: string) => api.post<void>(`${polls}/${pollId}/cancel`),
};
