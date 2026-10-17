import { Check, Copy, Link2, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { usePermissions } from '@/features/auth/queries';
import type { Team } from '@/features/teams/types';
import { TeamInvitationPermissions } from '@/shared/domain/permissions';
import { useCopyToClipboard } from '@/shared/hooks/useCopyToClipboard';
import { formatRelative, isPast } from '@/shared/lib/datetime';
import { shareLinks } from '@/shared/lib/links';
import { Badge, type BadgeTone } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { useConfirm } from '@/shared/ui/ConfirmDialog';
import { CopyField } from '@/shared/ui/CopyField';
import { Field, Input, Select } from '@/shared/ui/Form';
import { Skeleton } from '@/shared/ui/States';
import { useCreateInvitation, useRevokeInvitation, useTeamInvitations } from '../queries';
import type { TeamInvitation } from '../types';

const VALIDITY_OPTIONS = [
  { hours: 24, key: 'day' },
  { hours: 72, key: 'threeDays' },
  { hours: 168, key: 'week' },
  { hours: 720, key: 'month' },
] as const;

const useInvitationStatus = () => {
  const { t } = useTranslation();
  return (invitation: TeamInvitation): { label: string; tone: BadgeTone } => {
    if (invitation.isRevoked) return { label: t('invitations.revoked'), tone: 'danger' };
    if (isPast(invitation.expiresAt)) return { label: t('invitations.expired'), tone: 'neutral' };
    if (invitation.maxUses != null && invitation.useCount >= invitation.maxUses)
      return { label: t('invitations.limitReached'), tone: 'warning' };
    return { label: t('invitations.active'), tone: 'success' };
  };
};

function InvitationRow({ team, invitation }: { team: Team; invitation: TeamInvitation }) {
  const { t } = useTranslation();
  const { has } = usePermissions();
  const confirm = useConfirm();
  const status = useInvitationStatus()(invitation);
  const revoke = useRevokeInvitation(team.id);
  const { copy, copied } = useCopyToClipboard();
  const link = shareLinks.teamInvitation(invitation.token);

  return (
    <li className="flex flex-col gap-3 rounded-xl border border-border bg-surface p-3 sm:flex-row sm:items-center">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-surface-2 text-muted">
          <Link2 className="size-4" />
        </span>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone={status.tone}>{status.label}</Badge>
            <span className="text-xs text-muted">
              {invitation.maxUses != null
                ? t('invitations.uses', { used: invitation.useCount, max: invitation.maxUses })
                : t('invitations.usesUnlimited', { used: invitation.useCount })}
            </span>
          </div>
          <div className="mt-1 truncate font-mono text-xs text-subtle">{link}</div>
          {invitation.isUsable && (
            <div className="text-xs text-muted">{t('invitations.expires', { when: formatRelative(invitation.expiresAt) })}</div>
          )}
        </div>
      </div>
      <div className="flex gap-2">
        {invitation.isUsable && (
          <Button size="sm" variant="secondary" onClick={() => copy(link)}>
            {copied ? <Check /> : <Copy />} {copied ? t('common.copied') : t('common.copy')}
          </Button>
        )}
        {invitation.isUsable && has(TeamInvitationPermissions.Delete) && (
          <Button
            size="sm"
            variant="danger-ghost"
            loading={revoke.isPending}
            onClick={async () => {
              if (
                await confirm({
                  title: t('invitations.revokeTitle'),
                  description: t('invitations.revokeText'),
                  confirmLabel: t('invitations.revoke'),
                  tone: 'danger',
                })
              ) {
                revoke.mutate(invitation.id);
              }
            }}
          >
            <Trash2 /> {t('invitations.revoke')}
          </Button>
        )}
      </div>
    </li>
  );
}

/** Create, share and revoke invite links (head coach). */
export function InvitationsPanel({ team }: { team: Team }) {
  const { t } = useTranslation();
  const { has } = usePermissions();
  const invitations = useTeamInvitations(team.id, has(TeamInvitationPermissions.Default));
  const create = useCreateInvitation(team.id);
  const [validityHours, setValidityHours] = useState(168);
  const [maxUses, setMaxUses] = useState('');
  const [latest, setLatest] = useState<TeamInvitation | null>(null);

  const maxUsesValue = maxUses ? Number(maxUses) : null;
  const maxUsesInvalid = maxUsesValue != null && (!Number.isInteger(maxUsesValue) || maxUsesValue < 1 || maxUsesValue > 100);

  return (
    <div className="space-y-5">
      {has(TeamInvitationPermissions.Create) && (
        <div className="space-y-4 rounded-2xl border border-border bg-surface-2/60 p-4">
          <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
            <Field label={t('invitations.validity')}>
              <Select value={validityHours} onChange={(e) => setValidityHours(Number(e.target.value))}>
                {VALIDITY_OPTIONS.map((option) => (
                  <option key={option.hours} value={option.hours}>
                    {t(`invitations.validityOptions.${option.key}`)}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label={t('invitations.maxUses')} error={maxUsesInvalid ? t('validation.range', { min: 1, max: 100 }) : undefined}>
              <Input
                type="number"
                min={1}
                max={100}
                inputMode="numeric"
                placeholder={t('invitations.maxUsesPlaceholder')}
                value={maxUses}
                onChange={(e) => setMaxUses(e.target.value)}
              />
            </Field>
            <Button
              loading={create.isPending}
              disabled={maxUsesInvalid}
              onClick={() =>
                create.mutate({ validityHours, maxUses: maxUsesValue }, { onSuccess: (invitation) => setLatest(invitation) })
              }
            >
              <Plus /> {t('invitations.create')}
            </Button>
          </div>
          {latest && (
            <CopyField
              value={shareLinks.teamInvitation(latest.token)}
              shareText={t('invitations.shareText', { team: team.name, link: shareLinks.teamInvitation(latest.token) })}
            />
          )}
        </div>
      )}

      {invitations.isPending ? (
        <div className="space-y-2">
          <Skeleton className="h-16" />
          <Skeleton className="h-16" />
        </div>
      ) : invitations.data?.length ? (
        <ul className="space-y-2">
          {[...invitations.data]
            .sort((a, b) => Number(b.isUsable) - Number(a.isUsable) || b.creationTime.localeCompare(a.creationTime))
            .map((invitation) => (
              <InvitationRow key={invitation.id} team={team} invitation={invitation} />
            ))}
        </ul>
      ) : (
        <p className="text-sm text-muted">{t('invitations.empty')}</p>
      )}
    </div>
  );
}
