import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { lineupApi } from './api';
import type { Lineup, LineupCreateInput, LineupSuggestionRequest, LineupUpdateInput } from './types';

export const lineupKeys = {
  all: (teamId: string) => ['lineups', teamId] as const,
  list: (teamId: string) => [...lineupKeys.all(teamId), 'list'] as const,
  detail: (teamId: string, lineupId: string) => [...lineupKeys.all(teamId), 'detail', lineupId] as const,
};

export const useLineups = (teamId: string, enabled = true) =>
  useQuery({ queryKey: lineupKeys.list(teamId), queryFn: () => lineupApi.list(teamId), enabled });

export const useLineup = (teamId: string, lineupId: string) =>
  useQuery({
    queryKey: lineupKeys.detail(teamId, lineupId),
    queryFn: () => lineupApi.get(teamId, lineupId),
  });

const useLineupCacheWriter = (teamId: string) => {
  const queryClient = useQueryClient();
  return (lineup: Lineup) => {
    queryClient.setQueryData(lineupKeys.detail(teamId, lineup.id), lineup);
    void queryClient.invalidateQueries({ queryKey: lineupKeys.list(teamId) });
  };
};

export const useCreateLineup = (teamId: string) => {
  const write = useLineupCacheWriter(teamId);
  const { t } = useTranslation();
  return useMutation({
    mutationFn: (input: LineupCreateInput) => lineupApi.create(teamId, input),
    onSuccess: write,
    meta: { successMessage: t('lineups.created') },
  });
};

export const useUpdateLineup = (teamId: string, lineupId: string) => {
  const write = useLineupCacheWriter(teamId);
  const { t } = useTranslation();
  return useMutation({
    mutationFn: (input: LineupUpdateInput) => lineupApi.update(teamId, lineupId, input),
    onSuccess: write,
    meta: { successMessage: t('lineups.saved') },
  });
};

export const useDeleteLineup = (teamId: string) => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: (lineupId: string) => lineupApi.delete(teamId, lineupId),
    onSuccess: (_, lineupId) => {
      queryClient.removeQueries({ queryKey: lineupKeys.detail(teamId, lineupId) });
      void queryClient.invalidateQueries({ queryKey: lineupKeys.list(teamId) });
    },
    meta: { successMessage: t('lineups.deleted') },
  });
};

export const useSuggestLineup = (teamId: string) =>
  useMutation({ mutationFn: (input: LineupSuggestionRequest) => lineupApi.suggest(teamId, input) });
