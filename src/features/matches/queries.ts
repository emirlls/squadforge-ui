import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { markOwnAction } from '@/features/realtime/ownActions';
import { matchApi } from './api';
import type { Match, MatchCreateInput, MatchDetailsUpdateInput, MatchListInput, MatchResultInput } from './types';

export const matchKeys = {
  all: ['matches'] as const,
  lists: () => [...matchKeys.all, 'list'] as const,
  teamLists: (teamId: string) => [...matchKeys.lists(), teamId] as const,
  list: (input: MatchListInput) => [...matchKeys.teamLists(input.teamId), input] as const,
  detail: (id: string) => [...matchKeys.all, 'detail', id] as const,
  invitation: (token: string) => [...matchKeys.all, 'invitation', token] as const,
};

export const useMatches = (input: MatchListInput, enabled = true) =>
  useQuery({
    queryKey: matchKeys.list(input),
    queryFn: () => matchApi.list(input),
    placeholderData: keepPreviousData,
    enabled,
  });

export const useMatch = (id: string) => useQuery({ queryKey: matchKeys.detail(id), queryFn: () => matchApi.get(id) });

export const useMatchInvitationPreview = (token: string) =>
  useQuery({ queryKey: matchKeys.invitation(token), queryFn: () => matchApi.invitationPreview(token), retry: false });

/** Puts the returned match in the cache and refreshes both teams' fixtures and statistics. */
const useMatchCacheWriter = () => {
  const queryClient = useQueryClient();
  return (match: Match) => {
    queryClient.setQueryData(matchKeys.detail(match.id), match);
    void queryClient.invalidateQueries({ queryKey: matchKeys.lists() });
    void queryClient.invalidateQueries({ queryKey: ['statistics'] });
  };
};

const useMatchMutation = <TInput>(mutationFn: (input: TInput) => Promise<Match>, successMessage?: string) => {
  const write = useMatchCacheWriter();
  return useMutation({ mutationFn, onSuccess: write, meta: { successMessage } });
};

export const useCreateMatch = () => {
  const { t } = useTranslation();
  return useMatchMutation((input: MatchCreateInput) => matchApi.create(input), t('matches.created'));
};

export const useAcceptMatchInvitation = (token: string) => {
  const { t } = useTranslation();
  return useMatchMutation((teamId: string) => matchApi.acceptInvitation(token, teamId), t('join.matchAccepted'));
};

export const useRenewMatchInvitation = (id: string) => {
  const { t } = useTranslation();
  return useMatchMutation(
    (validityHours: number | null) => matchApi.renewInvitation(id, validityHours),
    t('matches.invitationRenewed'),
  );
};

export const useUpdateMatchDetails = (id: string) => {
  const { t } = useTranslation();
  return useMatchMutation(
    (input: MatchDetailsUpdateInput) => matchApi.updateDetails(id, input),
    t('matches.detailsUpdated'),
  );
};

export const useSubmitTeamSheet = (id: string) => {
  const { t } = useTranslation();
  return useMatchMutation((lineupId: string) => matchApi.submitTeamSheet(id, lineupId), t('matches.teamSheetSubmitted'));
};

export const useSubmitMatchResult = (id: string) => {
  const { t } = useTranslation();
  return useMatchMutation((input: MatchResultInput) => matchApi.submitResult(id, input), t('matches.resultSubmitted'));
};

export const useConfirmMatchResult = (id: string) => {
  const { t } = useTranslation();
  return useMatchMutation((_: void) => {
    markOwnAction(`MatchCompleted:${id}`);
    return matchApi.confirmResult(id);
  }, t('matches.resultConfirmed'));
};

export const useCancelMatch = (id: string) => {
  const { t } = useTranslation();
  return useMatchMutation((reason: string | null) => matchApi.cancel(id, reason), t('matches.cancelled'));
};
