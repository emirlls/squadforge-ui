import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { markOwnAction } from '@/features/realtime/ownActions';
import type { PagedResult } from '@/shared/api/types';
import type { AttendanceAnswer } from '@/shared/domain/enums';
import { attendanceApi } from './api';
import { withMemberAnswer, withMyAnswer } from './model/answers';
import type {
  AttendancePoll,
  AttendancePollCreateInput,
  AttendancePollListInput,
  AttendancePollSummary,
} from './types';

export const attendanceKeys = {
  all: ['attendance'] as const,
  lists: (teamId: string) => [...attendanceKeys.all, 'list', teamId] as const,
  list: (teamId: string, input: AttendancePollListInput) => [...attendanceKeys.lists(teamId), input] as const,
  detail: (pollId: string) => [...attendanceKeys.all, 'detail', pollId] as const,
};

export const useAttendancePolls = (teamId: string, input: AttendancePollListInput, enabled = true) =>
  useQuery({
    queryKey: attendanceKeys.list(teamId, input),
    queryFn: () => attendanceApi.list(teamId, input),
    placeholderData: keepPreviousData,
    enabled,
  });

export const useAttendancePoll = (pollId: string) =>
  useQuery({ queryKey: attendanceKeys.detail(pollId), queryFn: () => attendanceApi.get(pollId) });

const useAfterAttendanceChange = () => {
  const queryClient = useQueryClient();
  return (poll: AttendancePoll) => {
    queryClient.setQueryData(attendanceKeys.detail(poll.id), poll);
    void queryClient.invalidateQueries({ queryKey: attendanceKeys.lists(poll.teamId) });
  };
};

export const useCreateAttendancePoll = (teamId: string) => {
  const after = useAfterAttendanceChange();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: (input: AttendancePollCreateInput) => {
      // Only the head coach opens polls, so the team's next "opened" event is this one.
      markOwnAction(`AttendancePollOpened:${teamId}`);
      return attendanceApi.create(teamId, input);
    },
    onSuccess: after,
    meta: { successMessage: t('attendance.created') },
  });
};

/**
 * The answer shows at once on every card and the detail page; a refused one (e.g. the game has started) is rolled
 * back and the server's message is toasted.
 */
export const useRespondToAttendancePoll = (teamId: string, pollId: string, myMemberId: string | null) => {
  const queryClient = useQueryClient();
  const after = useAfterAttendanceChange();
  return useMutation({
    mutationFn: (answer: AttendanceAnswer) => {
      markOwnAction(`AttendanceResponded:${pollId}`);
      return attendanceApi.respond(pollId, answer);
    },
    onMutate: async (answer) => {
      const lists = { queryKey: attendanceKeys.lists(teamId) };
      const detailKey = attendanceKeys.detail(pollId);
      await Promise.all([
        queryClient.cancelQueries(lists),
        queryClient.cancelQueries({ queryKey: detailKey }),
      ]);

      const previous = {
        lists: queryClient.getQueriesData<PagedResult<AttendancePollSummary>>(lists),
        detail: queryClient.getQueryData<AttendancePoll>(detailKey),
      };
      queryClient.setQueriesData<PagedResult<AttendancePollSummary>>(
        lists,
        (page) =>
          page && {
            ...page,
            items: page.items.map((poll) => (poll.id === pollId ? withMyAnswer(poll, answer) : poll)),
          },
      );
      if (previous.detail) {
        queryClient.setQueryData(
          detailKey,
          withMemberAnswer(previous.detail, myMemberId, answer, new Date().toISOString()),
        );
      }
      return previous;
    },
    onError: (_error, _answer, previous) => {
      previous?.lists.forEach(([key, page]) => queryClient.setQueryData(key, page));
      if (previous?.detail) queryClient.setQueryData(attendanceKeys.detail(pollId), previous.detail);
    },
    onSuccess: after,
  });
};

export const useAddAttendanceInvitees = (pollId: string) => {
  const after = useAfterAttendanceChange();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: (memberIds: string[]) => attendanceApi.addInvitees(pollId, memberIds),
    onSuccess: after,
    meta: { successMessage: t('attendance.inviteesAdded') },
  });
};

export const useCancelAttendancePoll = (poll: Pick<AttendancePoll, 'id' | 'teamId'>) => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: () => attendanceApi.cancel(poll.id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: attendanceKeys.detail(poll.id) });
      void queryClient.invalidateQueries({ queryKey: attendanceKeys.lists(poll.teamId) });
    },
    meta: { successMessage: t('attendance.cancelledToast') },
  });
};
