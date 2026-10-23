import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import type { ListResult, PagedRequest, PagedResult } from '@/shared/api/types';
import { boardApi } from './api';
import { findListing } from './model/listing';
import type {
  BoardApplication,
  BoardApplyInput,
  BoardListing,
  BoardListingCreateInput,
  BoardPreferences,
} from './types';

export const boardKeys = {
  all: ['board'] as const,
  preferences: () => [...boardKeys.all, 'preferences'] as const,
  feeds: () => [...boardKeys.all, 'feed'] as const,
  feed: (input: PagedRequest) => [...boardKeys.feeds(), input] as const,
  mineLists: () => [...boardKeys.all, 'mine'] as const,
  mine: (input: PagedRequest) => [...boardKeys.mineLists(), input] as const,
  teamLists: (teamId: string) => [...boardKeys.all, 'team', teamId] as const,
  teamList: (teamId: string, input: PagedRequest) => [...boardKeys.teamLists(teamId), input] as const,
  detail: (listingId: string) => [...boardKeys.all, 'detail', listingId] as const,
  applications: (listingId: string) => [...boardKeys.all, 'applications', listingId] as const,
};

/** A team's listing from the cache (its detail or a page of the team's list), e.g. to name it in a notification. */
export const findCachedListing = (queryClient: QueryClient, teamId: string, listingId: string) =>
  queryClient.getQueryData<BoardListing>(boardKeys.detail(listingId)) ??
  findListing(
    queryClient
      .getQueriesData<PagedResult<BoardListing>>({ queryKey: boardKeys.teamLists(teamId) })
      .map(([, page]) => page),
    listingId,
  );

export const useBoardPreferences = () =>
  useQuery({ queryKey: boardKeys.preferences(), queryFn: boardApi.preferences });

export const useUpdateBoardPreferences = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: (input: BoardPreferences) => boardApi.updatePreferences(input),
    onSuccess: (preferences) => {
      queryClient.setQueryData(boardKeys.preferences(), preferences);
      // Another city, or following again, is another feed; nothing of the old one should flash up.
      queryClient.removeQueries({ queryKey: boardKeys.feeds() });
    },
    meta: { successMessage: t('board.preferences.saved') },
  });
};

/** Only used while the saved preferences follow the board (the API refuses it otherwise). */
export const useBoardFeed = (input: PagedRequest) =>
  useQuery({
    queryKey: boardKeys.feed(input),
    queryFn: () => boardApi.feed(input),
    placeholderData: keepPreviousData,
  });

export const useMyBoardApplications = (input: PagedRequest) =>
  useQuery({
    queryKey: boardKeys.mine(input),
    queryFn: () => boardApi.mine(input),
    placeholderData: keepPreviousData,
  });

export const useTeamBoardListings = (teamId: string, input: PagedRequest) =>
  useQuery({
    queryKey: boardKeys.teamList(teamId, input),
    queryFn: () => boardApi.teamList(teamId, input),
    placeholderData: keepPreviousData,
  });

export const useBoardListing = (listingId: string) =>
  useQuery({ queryKey: boardKeys.detail(listingId), queryFn: () => boardApi.get(listingId) });

/** Only the listing's head coach may load them. */
export const useBoardApplications = (listingId: string) =>
  useQuery({ queryKey: boardKeys.applications(listingId), queryFn: () => boardApi.applications(listingId) });

/** The returned listing replaces the cached one and every list that may show it refreshes. */
const useAfterListingChange = () => {
  const queryClient = useQueryClient();
  return (listing: BoardListing) => {
    queryClient.setQueryData(boardKeys.detail(listing.id), listing);
    void queryClient.invalidateQueries({ queryKey: boardKeys.feeds() });
    void queryClient.invalidateQueries({ queryKey: boardKeys.mineLists() });
    void queryClient.invalidateQueries({ queryKey: boardKeys.teamLists(listing.team.id) });
  };
};

export const usePublishBoardListing = (teamId: string) => {
  const after = useAfterListingChange();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: (input: BoardListingCreateInput) => boardApi.publish(teamId, input),
    onSuccess: after,
    meta: { successMessage: t('board.published') },
  });
};

export const useCloseBoardListing = (listingId: string) => {
  const after = useAfterListingChange();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: () => boardApi.close(listingId),
    onSuccess: after,
    meta: { successMessage: t('board.closedToast') },
  });
};

/** Applies, or updates a pending application (`isUpdate` only picks the success message). */
export const useApplyToBoardListing = (listingId: string, isUpdate: boolean) => {
  const after = useAfterListingChange();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: (input: BoardApplyInput) => boardApi.apply(listingId, input),
    onSuccess: after,
    meta: { successMessage: t(isUpdate ? 'board.apply.updated' : 'board.apply.sent') },
  });
};

export const useWithdrawBoardApplication = (listingId: string) => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: () => boardApi.withdraw(listingId),
    onSuccess: () => {
      queryClient.setQueryData<BoardListing>(
        boardKeys.detail(listingId),
        (listing) => listing && { ...listing, myApplication: null },
      );
      void queryClient.invalidateQueries({ queryKey: boardKeys.feeds() });
      void queryClient.invalidateQueries({ queryKey: boardKeys.mineLists() });
    },
    meta: { successMessage: t('board.withdrawn') },
  });
};

/** Head coach: the decision shows on the application at once; the listing's counts refresh. */
export const useDecideBoardApplication = (
  listing: Pick<BoardListing, 'id' | 'team'>,
  applicationId: string,
) => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: (accepted: boolean) => boardApi.decide(applicationId, accepted),
    onSuccess: (application) => {
      queryClient.setQueryData<ListResult<BoardApplication>>(
        boardKeys.applications(listing.id),
        (list) =>
          list && { items: list.items.map((item) => (item.id === application.id ? application : item)) },
      );
      void queryClient.invalidateQueries({ queryKey: boardKeys.detail(listing.id) });
      void queryClient.invalidateQueries({ queryKey: boardKeys.teamLists(listing.team.id) });
    },
    meta: { successMessage: t('board.applications.decided') },
  });
};
