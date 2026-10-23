import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { teamApi } from './api';
import type { Team, TeamAdminListInput, TeamCreateInput, TeamMemberUpdateInput, TeamProfileInput } from './types';

export const teamKeys = {
  all: ['teams'] as const,
  mine: () => [...teamKeys.all, 'mine'] as const,
  details: () => [...teamKeys.all, 'detail'] as const,
  detail: (id: string) => [...teamKeys.details(), id] as const,
  admin: (input: TeamAdminListInput) => [...teamKeys.all, 'admin', input] as const,
};

export const useMyTeams = () => useQuery({ queryKey: teamKeys.mine(), queryFn: teamApi.mine });

export const useTeam = (id: string | undefined) =>
  useQuery({ queryKey: teamKeys.detail(id ?? ''), queryFn: () => teamApi.get(id!), enabled: !!id });

export const useAdminTeams = (input: TeamAdminListInput) =>
  useQuery({
    queryKey: teamKeys.admin(input),
    queryFn: () => teamApi.getAll(input),
    placeholderData: keepPreviousData,
  });

/** Writes the returned team into the cache and refreshes the team list. */
const useTeamCacheWriter = () => {
  const queryClient = useQueryClient();
  return (team: Team) => {
    queryClient.setQueryData(teamKeys.detail(team.id), team);
    void queryClient.invalidateQueries({ queryKey: teamKeys.mine() });
  };
};

export const useCreateTeam = () => {
  const write = useTeamCacheWriter();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: (input: TeamCreateInput) => teamApi.create(input),
    onSuccess: write,
    meta: { successMessage: t('teams.created') },
  });
};

export const useUpdateTeam = (id: string) => {
  const write = useTeamCacheWriter();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: (input: TeamProfileInput) => teamApi.update(id, input),
    onSuccess: write,
    meta: { successMessage: t('teams.updated') },
  });
};

export const useDeleteTeam = (id: string) => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: () => teamApi.delete(id),
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: teamKeys.detail(id) });
      void queryClient.invalidateQueries({ queryKey: teamKeys.mine() });
    },
    meta: { successMessage: t('teams.settings.deleted') },
  });
};

export const useUploadTeamLogo = (id: string) => {
  const write = useTeamCacheWriter();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: (file: File) => teamApi.uploadLogo(id, file),
    onSuccess: write,
    meta: { successMessage: t('teams.settings.logoUploaded') },
  });
};

export const useDeleteTeamLogo = (id: string) => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: () => teamApi.deleteLogo(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: teamKeys.all }),
    meta: { successMessage: t('teams.settings.logoRemoved') },
  });
};

export const useUpdateMember = (teamId: string) => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: ({ memberId, input }: { memberId: string; input: TeamMemberUpdateInput }) =>
      teamApi.updateMember(teamId, memberId, input),
    onSuccess: (member) => {
      queryClient.setQueryData<Team>(teamKeys.detail(teamId), (team) =>
        team ? { ...team, members: team.members.map((m) => (m.id === member.id ? member : m)) } : team,
      );
    },
    meta: { successMessage: t('teams.squad.cardUpdated') },
  });
};

export const useRemoveMember = (teamId: string) => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: (memberId: string) => teamApi.removeMember(teamId, memberId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: teamKeys.all }),
    meta: { successMessage: t('teams.squad.removed') },
  });
};

export const useTransferHeadCoach = (teamId: string) => {
  const write = useTeamCacheWriter();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: (memberId: string) => teamApi.transferHeadCoach(teamId, memberId),
    onSuccess: write,
    meta: { successMessage: t('teams.squad.headCoachTransferred') },
  });
};

export const useLeaveTeam = (teamId: string) => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: () => teamApi.leave(teamId),
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: teamKeys.detail(teamId) });
      void queryClient.invalidateQueries({ queryKey: teamKeys.mine() });
    },
    meta: { successMessage: t('teams.squad.left') },
  });
};
