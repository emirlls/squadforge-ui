import type { QueryClient } from '@tanstack/react-query';
import i18n from '@/shared/i18n';
import { paths } from '@/shared/config/paths';
import { BoardApplicationStatus, PollPurpose, TeamRole } from '@/shared/domain/enums';
import { attendanceKeys } from '@/features/attendance/queries';
import { boardKeys, findCachedListing } from '@/features/board/queries';
import { lineupKeys } from '@/features/lineups/queries';
import { matchKeys } from '@/features/matches/queries';
import { playerCardKeys } from '@/features/playerCards/queries';
import { pollKeys } from '@/features/polls/queries';
import type { Poll } from '@/features/polls/types';
import { ownPredictionKey, predictionKeys } from '@/features/predictions/queries';
import { statisticsKeys } from '@/features/statistics/queries';
import { teamKeys } from '@/features/teams/queries';
import type { TeamSummary } from '@/features/teams/types';
import type { HubEventName, HubEvents } from './events';
import { consumeOwnAction } from './ownActions';

export interface RealtimeNotice {
  message: string;
  tone: 'info' | 'success' | 'warning';
  action?: { label: string; to: string };
}

export interface RealtimeContext {
  queryClient: QueryClient;
  currentUserId: string | null;
  notify: (notice: RealtimeNotice) => void;
  /** The user was removed from this team while looking at it. */
  onRemovedFromTeam: (teamId: string) => void;
}

type Handler<K extends HubEventName> = (payload: HubEvents[K], context: RealtimeContext) => void;
type HandlerMap = { [K in HubEventName]: Handler<K> };

const myTeams = (queryClient: QueryClient) => queryClient.getQueryData<TeamSummary[]>(teamKeys.mine()) ?? [];

const coaches = (queryClient: QueryClient, teamId: string | null | undefined) =>
  !!teamId && myTeams(queryClient).some((team) => team.id === teamId && team.myRole === TeamRole.HeadCoach);

/** The team id the user belongs to among the given ones (for building links). */
const myTeamAmong = (queryClient: QueryClient, ...teamIds: (string | null | undefined)[]) =>
  teamIds.find((id) => !!id && myTeams(queryClient).some((team) => team.id === id)) ?? null;

/**
 * A match change moves it between the prediction lists, opens or locks its predictions and feeds the forecast
 * (kick-off, team sheets, result), for both teams.
 */
const invalidateMatchPredictions = (
  queryClient: QueryClient,
  matchId: string,
  ...teamIds: (string | null)[]
) => {
  for (const teamId of teamIds) {
    if (!teamId) continue;
    void queryClient.invalidateQueries({ queryKey: predictionKeys.lists(teamId) });
    void queryClient.invalidateQueries({ queryKey: predictionKeys.match(teamId, matchId) });
    void queryClient.invalidateQueries({ queryKey: predictionKeys.forecast(teamId, matchId) });
  }
};

const invalidateMatch = (
  queryClient: QueryClient,
  { matchId, homeTeamId, awayTeamId }: { matchId: string; homeTeamId: string; awayTeamId: string | null },
) => {
  void queryClient.invalidateQueries({ queryKey: matchKeys.detail(matchId) });
  void queryClient.invalidateQueries({ queryKey: matchKeys.teamLists(homeTeamId) });
  if (awayTeamId) void queryClient.invalidateQueries({ queryKey: matchKeys.teamLists(awayTeamId) });
  void queryClient.invalidateQueries({ queryKey: statisticsKeys.match(matchId) });
  invalidateMatchPredictions(queryClient, matchId, homeTeamId, awayTeamId);
};

const invalidateTeamStatistics = (queryClient: QueryClient, ...teamIds: (string | null)[]) => {
  for (const teamId of teamIds) {
    if (teamId) void queryClient.invalidateQueries({ queryKey: statisticsKeys.team(teamId) });
  }
};

const invalidateAttendancePoll = (
  queryClient: QueryClient,
  { pollId, teamId }: { pollId: string; teamId: string },
) => {
  void queryClient.invalidateQueries({ queryKey: attendanceKeys.detail(pollId) });
  void queryClient.invalidateQueries({ queryKey: attendanceKeys.lists(teamId) });
};

/** Whole-team attendance polls ask newcomers too and leavers drop out of every poll; no attendance event says so. */
const invalidateAttendanceMembers = (queryClient: QueryClient) =>
  void queryClient.invalidateQueries({ queryKey: attendanceKeys.all });

/**
 * What every hub event does to the UI: which cached queries become stale and which events are worth a toast.
 * Events caused by the user's own action are not announced back to them.
 */
export const realtimeHandlers: HandlerMap = {
  TeamUpdated: ({ teamId }, { queryClient }) => {
    void queryClient.invalidateQueries({ queryKey: teamKeys.detail(teamId) });
    void queryClient.invalidateQueries({ queryKey: teamKeys.mine() });
  },

  MemberJoined: ({ teamId, userId, displayName }, { queryClient, currentUserId, notify }) => {
    void queryClient.invalidateQueries({ queryKey: teamKeys.detail(teamId) });
    void queryClient.invalidateQueries({ queryKey: teamKeys.mine() });
    invalidateAttendanceMembers(queryClient);
    if (userId !== currentUserId) {
      notify({
        tone: 'success',
        message: i18n.t('realtime.memberJoined', { name: displayName }),
        action: { label: i18n.t('realtime.open'), to: paths.team(teamId) },
      });
    }
  },

  MemberLeft: ({ teamId, userId, wasRemoved }, { queryClient, currentUserId, notify, onRemovedFromTeam }) => {
    if (userId === currentUserId) {
      queryClient.removeQueries({ queryKey: teamKeys.detail(teamId) });
      void queryClient.invalidateQueries({ queryKey: teamKeys.mine() });
      if (wasRemoved) {
        notify({ tone: 'warning', message: i18n.t('realtime.removedFromTeam') });
        onRemovedFromTeam(teamId);
      }
      return;
    }
    void queryClient.invalidateQueries({ queryKey: teamKeys.detail(teamId) });
    void queryClient.invalidateQueries({ queryKey: teamKeys.mine() });
    void queryClient.invalidateQueries({ queryKey: lineupKeys.all(teamId) });
    invalidateAttendanceMembers(queryClient);
    // Leavers drop out of the prediction leaderboard.
    void queryClient.invalidateQueries({ queryKey: predictionKeys.leaderboard(teamId) });
  },

  LineupChanged: ({ teamId, lineupId, isDeleted }, { queryClient }) => {
    void queryClient.invalidateQueries({ queryKey: lineupKeys.list(teamId) });
    if (isDeleted) {
      queryClient.removeQueries({ queryKey: lineupKeys.detail(teamId, lineupId) });
    } else {
      void queryClient.invalidateQueries({ queryKey: lineupKeys.detail(teamId, lineupId) });
    }
  },

  PollOpened: ({ pollId, teamId, title }, { queryClient, notify }) => {
    void queryClient.invalidateQueries({ queryKey: pollKeys.lists(teamId) });
    if (!coaches(queryClient, teamId)) {
      notify({
        tone: 'info',
        message: i18n.t('realtime.pollOpened', { title }),
        action: { label: i18n.t('realtime.vote'), to: paths.poll(teamId, pollId) },
      });
    }
  },

  PollBallotSubmitted: ({ pollId, teamId, ballotCount }, { queryClient }) => {
    // Live turnout without refetching the whole poll.
    queryClient.setQueryData<Poll>(pollKeys.detail(pollId), (poll) => (poll ? { ...poll, ballotCount } : poll));
    void queryClient.invalidateQueries({ queryKey: pollKeys.lists(teamId) });
  },

  PollCandidatesAdded: ({ pollId, teamId }, { queryClient }) => {
    // New names on the ballot, and with restricted voting the added members may now vote.
    void queryClient.invalidateQueries({ queryKey: pollKeys.detail(pollId) });
    void queryClient.invalidateQueries({ queryKey: pollKeys.lists(teamId) });
  },

  PollClosed: ({ pollId, teamId, purpose, matchId }, { queryClient, notify }) => {
    void queryClient.invalidateQueries({ queryKey: pollKeys.detail(pollId) });
    void queryClient.invalidateQueries({ queryKey: pollKeys.results(pollId) });
    void queryClient.invalidateQueries({ queryKey: pollKeys.lists(teamId) });
    invalidateTeamStatistics(queryClient, teamId);
    if (matchId) void queryClient.invalidateQueries({ queryKey: statisticsKeys.match(matchId) });
    if (purpose === PollPurpose.SkillAssessment) {
      // New skill ratings: squad and own player cards, lineup ratings and suggestions change.
      void queryClient.invalidateQueries({ queryKey: teamKeys.detail(teamId) });
      void queryClient.invalidateQueries({ queryKey: lineupKeys.all(teamId) });
      void queryClient.invalidateQueries({ queryKey: playerCardKeys.mine() });
    }
    if (!coaches(queryClient, teamId)) {
      notify({
        tone: 'success',
        message: i18n.t('realtime.pollClosed'),
        action: { label: i18n.t('realtime.open'), to: paths.poll(teamId, pollId) },
      });
    }
  },

  AttendancePollOpened: ({ pollId, teamId, title }, { queryClient, notify }) => {
    void queryClient.invalidateQueries({ queryKey: attendanceKeys.lists(teamId) });
    if (consumeOwnAction(`AttendancePollOpened:${teamId}`)) return;
    notify({
      tone: 'info',
      message: i18n.t('realtime.attendancePollOpened', { title }),
      action: { label: i18n.t('realtime.open'), to: paths.teamAttendancePoll(teamId, pollId) },
    });
  },

  AttendancePollUpdated: (payload, { queryClient }) => invalidateAttendancePoll(queryClient, payload),

  AttendanceResponded: (payload, { queryClient }) => {
    // The caller's own answer is in the cache already (optimistic update, then the poll the API returned).
    if (consumeOwnAction(`AttendanceResponded:${payload.pollId}`)) return;
    invalidateAttendancePoll(queryClient, payload);
  },

  ScorePredictionSubmitted: ({ matchId, teamId, teamMemberId }, { queryClient }) => {
    // The caller's own prediction is in the cache already (the match the API returned).
    if (consumeOwnAction(ownPredictionKey(matchId, teamMemberId))) return;
    void queryClient.invalidateQueries({ queryKey: predictionKeys.lists(teamId) });
    void queryClient.invalidateQueries({ queryKey: predictionKeys.match(teamId, matchId) });
  },

  ScorePredictionsSettled: ({ teamIds }, { queryClient, notify }) => {
    // Points on the settled match and the leaderboard change, and the match moves to the settled list.
    for (const teamId of teamIds) {
      void queryClient.invalidateQueries({ queryKey: predictionKeys.team(teamId) });
    }
    const teamId = myTeamAmong(queryClient, ...teamIds);
    notify({
      tone: 'success',
      message: i18n.t('realtime.predictionsSettled'),
      action: teamId ? { label: i18n.t('realtime.open'), to: paths.teamPredictions(teamId) } : undefined,
    });
  },

  BoardApplicationSubmitted: ({ listingId, teamId }, { queryClient, notify }) => {
    // Every member's team listings refresh; only the head coach sees counts and applications, and is told.
    void queryClient.invalidateQueries({ queryKey: boardKeys.teamLists(teamId) });
    void queryClient.invalidateQueries({ queryKey: boardKeys.detail(listingId) });
    if (!coaches(queryClient, teamId)) return;
    void queryClient.invalidateQueries({ queryKey: boardKeys.applications(listingId) });
    const title = findCachedListing(queryClient, teamId, listingId)?.title;
    notify({
      tone: 'info',
      message: title
        ? i18n.t('realtime.boardApplicationSubmitted', { title })
        : i18n.t('realtime.boardApplicationSubmittedUntitled'),
      action: { label: i18n.t('realtime.open'), to: paths.teamBoardListing(teamId, listingId) },
    });
  },

  BoardApplicationDecided: ({ listingId, listingTitle, status }, { queryClient, notify }) => {
    void queryClient.invalidateQueries({ queryKey: boardKeys.mineLists() });
    void queryClient.invalidateQueries({ queryKey: boardKeys.feeds() });
    void queryClient.invalidateQueries({ queryKey: boardKeys.detail(listingId) });
    const accepted = status === BoardApplicationStatus.Accepted;
    notify({
      tone: accepted ? 'success' : 'warning',
      message: i18n.t(accepted ? 'realtime.boardApplicationAccepted' : 'realtime.boardApplicationRejected', {
        title: listingTitle,
      }),
      action: { label: i18n.t('realtime.open'), to: paths.myBoardApplications },
    });
  },

  MatchScheduled: (payload, { queryClient, notify }) => {
    invalidateMatch(queryClient, payload);
    if (coaches(queryClient, payload.homeTeamId)) {
      notify({
        tone: 'success',
        message: i18n.t('realtime.matchScheduled'),
        action: { label: i18n.t('realtime.open'), to: paths.match(payload.homeTeamId, payload.matchId) },
      });
    }
  },

  MatchUpdated: (payload, { queryClient }) => invalidateMatch(queryClient, payload),

  MatchResultProposed: (payload, { queryClient, notify }) => {
    invalidateMatch(queryClient, payload);
    const confirmingTeam = payload.proposedByTeamId === payload.homeTeamId ? payload.awayTeamId : payload.homeTeamId;
    if (coaches(queryClient, confirmingTeam)) {
      notify({
        tone: 'warning',
        message: i18n.t('realtime.matchResultProposed', { home: payload.homeScore, away: payload.awayScore }),
        action: { label: i18n.t('realtime.open'), to: paths.match(confirmingTeam, payload.matchId) },
      });
    }
  },

  MatchCompleted: (payload, { queryClient, notify }) => {
    invalidateMatch(queryClient, payload);
    invalidateTeamStatistics(queryClient, payload.homeTeamId, payload.awayTeamId);
    if (consumeOwnAction(`MatchCompleted:${payload.matchId}`)) return;
    const teamId = myTeamAmong(queryClient, payload.homeTeamId, payload.awayTeamId);
    notify({
      tone: 'success',
      message: i18n.t('realtime.matchCompleted', { home: payload.homeScore, away: payload.awayScore }),
      action: teamId ? { label: i18n.t('realtime.open'), to: paths.match(teamId, payload.matchId) } : undefined,
    });
  },

  MatchCancelled: (payload, { queryClient, notify }) => {
    invalidateMatch(queryClient, payload);
    const otherTeam = payload.cancelledByTeamId === payload.homeTeamId ? payload.awayTeamId : payload.homeTeamId;
    if (myTeamAmong(queryClient, otherTeam) && !coaches(queryClient, payload.cancelledByTeamId)) {
      notify({ tone: 'warning', message: i18n.t('realtime.matchCancelled') });
    }
  },
};
