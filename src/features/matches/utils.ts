import { MatchSide, MatchStatus } from '@/shared/domain/enums';
import type { Match } from './types';

export const upcomingStatuses: MatchStatus[] = [MatchStatus.AwaitingOpponent, MatchStatus.Scheduled, MatchStatus.ResultPending];

export const isUpcoming = (status: MatchStatus) => upcomingStatuses.includes(status);

/** The caller's team in the match, when they play in it. */
export const myTeamOf = (match: Match) =>
  match.mySide === MatchSide.Home ? match.homeTeam : match.mySide === MatchSide.Away ? match.awayTeam : null;

export const opponentOf = (match: Match) =>
  match.mySide === MatchSide.Home ? match.awayTeam : match.mySide === MatchSide.Away ? match.homeTeam : null;

export const canEditDetails = (match: Match) =>
  match.canManage && (match.status === MatchStatus.AwaitingOpponent || match.status === MatchStatus.Scheduled);

export const canReportResult = (match: Match) =>
  match.canManage && (match.status === MatchStatus.Scheduled || match.status === MatchStatus.ResultPending);

export const canCancel = (match: Match) =>
  match.canManage && match.status !== MatchStatus.Completed && match.status !== MatchStatus.Cancelled;
