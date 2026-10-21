import type { PlayerPosition } from '@/shared/domain/enums';

export interface TeamInvitation {
  id: string;
  teamId: string;
  token: string;
  link: string;
  expiresAt: string;
  maxUses: number | null;
  useCount: number;
  isRevoked: boolean;
  isUsable: boolean;
  creationTime: string;
}

export interface TeamInvitationPreview {
  teamId: string;
  teamName: string;
  shortName: string | null;
  logoUrl: string | null;
  primaryColor: string | null;
  memberCount: number;
  headCoachName: string;
  expiresAt: string;
  isUsable: boolean;
  isAlreadyMember: boolean;
}

export interface TeamInvitationCreateInput {
  validityHours: number | null;
  maxUses: number | null;
}

export interface TeamInvitationAcceptInput {
  displayName: string | null;
  primaryPosition: PlayerPosition | null;
}
