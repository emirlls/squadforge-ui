import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { useIsAuthenticated } from '@/features/auth/queries';
import { teamKeys } from '@/features/teams/queries';
import { invitationApi } from './api';
import type { TeamInvitationAcceptInput, TeamInvitationCreateInput } from './types';

export const invitationKeys = {
  list: (teamId: string) => ['teams', 'detail', teamId, 'invitations'] as const,
  preview: (token: string, authenticated: boolean) => ['team-invitation', token, authenticated] as const,
};

export const useTeamInvitations = (teamId: string, enabled = true) =>
  useQuery({ queryKey: invitationKeys.list(teamId), queryFn: () => invitationApi.list(teamId), enabled });

export const useInvitationPreview = (token: string) => {
  const authenticated = useIsAuthenticated();
  return useQuery({
    queryKey: invitationKeys.preview(token, authenticated),
    queryFn: () => invitationApi.preview(token),
    retry: false,
  });
};

export const useCreateInvitation = (teamId: string) => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: (input: TeamInvitationCreateInput) => invitationApi.create(teamId, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: invitationKeys.list(teamId) }),
    meta: { successMessage: t('invitations.created') },
  });
};

export const useRevokeInvitation = (teamId: string) => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: (invitationId: string) => invitationApi.revoke(teamId, invitationId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: invitationKeys.list(teamId) }),
    meta: { successMessage: t('invitations.revokedToast') },
  });
};

export const useAcceptInvitation = (token: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: TeamInvitationAcceptInput) => invitationApi.accept(token, input),
    onSuccess: (team) => {
      queryClient.setQueryData(teamKeys.detail(team.id), team);
      void queryClient.invalidateQueries({ queryKey: teamKeys.mine() });
    },
  });
};
