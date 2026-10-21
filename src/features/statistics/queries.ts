import { useQuery } from '@tanstack/react-query';
import { statisticsApi } from './api';

export const statisticsKeys = {
  all: ['statistics'] as const,
  team: (teamId: string) => [...statisticsKeys.all, 'team', teamId] as const,
  match: (matchId: string) => [...statisticsKeys.all, 'match', matchId] as const,
};

export const useTeamStatistics = (teamId: string, enabled = true) =>
  useQuery({ queryKey: statisticsKeys.team(teamId), queryFn: () => statisticsApi.team(teamId), enabled });

export const useMatchStatistics = (matchId: string, enabled = true) =>
  useQuery({ queryKey: statisticsKeys.match(matchId), queryFn: () => statisticsApi.match(matchId), enabled });
