import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { teamKeys } from '@/features/teams/queries';
import { PollStatus } from '@/shared/domain/enums';
import { pollApi } from './api';
import type {
  MatchReviewPollCreateInput,
  Poll,
  PollAnswer,
  PollListInput,
  SkillAssessmentPollCreateInput,
} from './types';

export const pollKeys = {
  all: ['polls'] as const,
  lists: (teamId: string) => [...pollKeys.all, 'list', teamId] as const,
  list: (teamId: string, input: PollListInput) => [...pollKeys.lists(teamId), input] as const,
  detail: (pollId: string) => [...pollKeys.all, 'detail', pollId] as const,
  results: (pollId: string) => [...pollKeys.all, 'results', pollId] as const,
};

export const usePolls = (teamId: string, input: PollListInput, enabled = true) =>
  useQuery({
    queryKey: pollKeys.list(teamId, input),
    queryFn: () => pollApi.list(teamId, input),
    placeholderData: keepPreviousData,
    enabled,
  });

export const usePoll = (pollId: string) =>
  useQuery({ queryKey: pollKeys.detail(pollId), queryFn: () => pollApi.get(pollId) });

/** Results exist once the poll is closed. */
export const usePollResults = (poll: Poll | undefined) =>
  useQuery({
    queryKey: pollKeys.results(poll?.id ?? ''),
    queryFn: () => pollApi.results(poll!.id),
    enabled: poll?.status === PollStatus.Closed,
  });

const useAfterPollChange = () => {
  const queryClient = useQueryClient();
  return (poll: Poll) => {
    queryClient.setQueryData(pollKeys.detail(poll.id), poll);
    void queryClient.invalidateQueries({ queryKey: pollKeys.lists(poll.teamId) });
  };
};

export const useCreateSkillAssessment = (teamId: string) => {
  const after = useAfterPollChange();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: (input: SkillAssessmentPollCreateInput) => pollApi.createSkillAssessment(teamId, input),
    onSuccess: after,
    meta: { successMessage: t('polls.created') },
  });
};

export const useCreateMatchReview = (matchId: string) => {
  const after = useAfterPollChange();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: (input: MatchReviewPollCreateInput) => pollApi.createMatchReview(matchId, input),
    onSuccess: after,
    meta: { successMessage: t('polls.created') },
  });
};

export const useSubmitBallot = (pollId: string) => {
  const after = useAfterPollChange();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: (answers: PollAnswer[]) => pollApi.submitBallot(pollId, answers),
    onSuccess: after,
    meta: { successMessage: t('polls.ballotSubmitted') },
  });
};

export const useExtendPollDeadline = (pollId: string) => {
  const after = useAfterPollChange();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: (closesAt: string) => pollApi.extendDeadline(pollId, closesAt),
    onSuccess: after,
    meta: { successMessage: t('polls.extended') },
  });
};

export const useAddPollCandidates = (pollId: string) => {
  const after = useAfterPollChange();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: (memberIds: string[]) => pollApi.addCandidates(pollId, memberIds),
    onSuccess: after,
    meta: { successMessage: t('polls.candidatesAdded') },
  });
};

/** Closing a skill assessment changes ratings, so the squad and lineups are refreshed too. */
const useInvalidateAfterPollEnd = () => {
  const queryClient = useQueryClient();
  return (pollId: string, teamId: string) => {
    void queryClient.invalidateQueries({ queryKey: pollKeys.detail(pollId) });
    void queryClient.invalidateQueries({ queryKey: pollKeys.lists(teamId) });
    void queryClient.invalidateQueries({ queryKey: teamKeys.detail(teamId) });
    void queryClient.invalidateQueries({ queryKey: ['lineups', teamId] });
    void queryClient.invalidateQueries({ queryKey: ['statistics'] });
  };
};

export const useClosePoll = (poll: Poll) => {
  const queryClient = useQueryClient();
  const invalidate = useInvalidateAfterPollEnd();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: () => pollApi.close(poll.id),
    onSuccess: (result) => {
      queryClient.setQueryData(pollKeys.results(poll.id), result);
      invalidate(poll.id, poll.teamId);
    },
    meta: { successMessage: t('polls.closedToast') },
  });
};

export const useCancelPoll = (poll: Poll) => {
  const invalidate = useInvalidateAfterPollEnd();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: () => pollApi.cancel(poll.id),
    onSuccess: () => invalidate(poll.id, poll.teamId),
    meta: { successMessage: t('polls.cancelledToast') },
  });
};
