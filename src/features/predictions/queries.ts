import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { markOwnAction } from '@/features/realtime/ownActions';
import type { PagedResult } from '@/shared/api/types';
import { predictionApi } from './api';
import { withMatchPredictions } from './model/predictions';
import type { MatchPredictions, ScorePredictionInput, ScorePredictionListInput } from './types';

export const predictionKeys = {
  all: ['predictions'] as const,
  team: (teamId: string) => [...predictionKeys.all, teamId] as const,
  lists: (teamId: string) => [...predictionKeys.team(teamId), 'list'] as const,
  list: (teamId: string, input: ScorePredictionListInput) =>
    [...predictionKeys.lists(teamId), input] as const,
  leaderboard: (teamId: string) => [...predictionKeys.team(teamId), 'leaderboard'] as const,
  match: (teamId: string, matchId: string) => [...predictionKeys.team(teamId), 'match', matchId] as const,
  forecast: (teamId: string, matchId: string) =>
    [...predictionKeys.team(teamId), 'forecast', matchId] as const,
};

/** The hub event a member's own prediction causes, so it is not refetched once more. */
export const ownPredictionKey = (matchId: string, teamMemberId: string) =>
  `ScorePredictionSubmitted:${matchId}:${teamMemberId}`;

export const useMatchPredictionsList = (teamId: string, input: ScorePredictionListInput) =>
  useQuery({
    queryKey: predictionKeys.list(teamId, input),
    queryFn: () => predictionApi.list(teamId, input),
    placeholderData: keepPreviousData,
  });

export const usePredictionLeaderboard = (teamId: string) =>
  useQuery({
    queryKey: predictionKeys.leaderboard(teamId),
    queryFn: () => predictionApi.leaderboard(teamId),
  });

export const useMatchPredictions = (teamId: string, matchId: string) =>
  useQuery({
    queryKey: predictionKeys.match(teamId, matchId),
    queryFn: () => predictionApi.get(teamId, matchId),
  });

/** Loaded only once asked for (the card's expander); the match events refresh it. */
export const useScoreForecast = (teamId: string, matchId: string, enabled: boolean) =>
  useQuery({
    queryKey: predictionKeys.forecast(teamId, matchId),
    queryFn: () => predictionApi.forecast(teamId, matchId),
    enabled,
    staleTime: 5 * 60_000,
  });

/**
 * Saves the caller's prediction and puts the returned match in the list pages and the match page. A refused one (the
 * kick-off has just passed) refetches both, so the card shows the lock.
 */
export const useSubmitScorePrediction = (teamId: string, matchId: string, myMemberId: string | null) => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: (input: ScorePredictionInput) => {
      if (myMemberId) markOwnAction(ownPredictionKey(matchId, myMemberId));
      return predictionApi.submit(teamId, matchId, input);
    },
    onSuccess: (item: MatchPredictions) => {
      queryClient.setQueryData(predictionKeys.match(teamId, matchId), item);
      queryClient.setQueriesData<PagedResult<MatchPredictions>>(
        { queryKey: predictionKeys.lists(teamId) },
        (page) => page && withMatchPredictions(page, item),
      );
    },
    onError: () => {
      void queryClient.invalidateQueries({ queryKey: predictionKeys.match(teamId, matchId) });
      void queryClient.invalidateQueries({ queryKey: predictionKeys.lists(teamId) });
    },
    meta: { successMessage: t('predictions.saved') },
  });
};
