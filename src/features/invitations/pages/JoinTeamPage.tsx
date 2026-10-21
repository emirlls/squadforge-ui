import { CalendarClock, Crown, LinkIcon, LogIn, UserPlus, Users } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation, useNavigate, useParams } from 'react-router';
import { useCurrentUser, useIsAuthenticated, usePermission } from '@/features/auth/queries';
import { useLabels } from '@/features/lookups/queries';
import { useRealtime } from '@/features/realtime/RealtimeProvider';
import { TeamCrest } from '@/features/teams/components/TeamCrest';
import { loginWithReturn, paths } from '@/shared/config/paths';
import { TeamInvitationPermissions } from '@/shared/domain/permissions';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { formatDateTime } from '@/shared/lib/datetime';
import { withAlpha } from '@/shared/lib/color';
import { Button, ButtonLink } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { Field, Input, Select } from '@/shared/ui/Form';
import { EmptyState, ErrorState, Skeleton } from '@/shared/ui/States';
import { toast } from 'sonner';
import { useAcceptInvitation, useInvitationPreview } from '../queries';
import type { PlayerPosition } from '@/shared/domain/enums';

export default function JoinTeamPage() {
  const { t } = useTranslation();
  const { token = '' } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const authenticated = useIsAuthenticated();
  const user = useCurrentUser();
  const canAccept = usePermission(TeamInvitationPermissions.Accept);
  const labels = useLabels();
  const { joinTeam } = useRealtime();
  const preview = useInvitationPreview(token);
  const accept = useAcceptInvitation(token);
  const [displayName, setDisplayName] = useState('');
  const [position, setPosition] = useState('');
  useDocumentTitle(preview.data ? preview.data.teamName : t('join.teamTitle'));

  if (preview.isPending) return <Skeleton className="h-96" />;

  if (preview.isError) {
    return preview.error.isNotFound ? (
      <EmptyState icon={<LinkIcon />} title={t('join.invalidTitle')} description={t('join.invalidText')} />
    ) : (
      <ErrorState error={preview.error} onRetry={() => preview.refetch()} />
    );
  }

  const invitation = preview.data;
  const here = location.pathname;

  const handleAccept = () =>
    accept.mutate(
      {
        displayName: displayName.trim() || null,
        primaryPosition: position ? (Number(position) as PlayerPosition) : null,
      },
      {
        onSuccess: (team) => {
          toast.success(t('join.joined', { team: team.name }));
          void joinTeam(team.id);
          navigate(paths.team(team.id), { replace: true });
        },
      },
    );

  return (
    <Card className="overflow-hidden">
      <div
        className="relative px-6 pt-8 pb-6 text-center text-white"
        style={{
          background: `linear-gradient(140deg, ${withAlpha(invitation.primaryColor, 0.95, '#14532d')}, #0b1220 120%)`,
        }}
      >
        <div className="absolute inset-0 bg-[repeating-linear-gradient(90deg,transparent_0_30px,rgba(255,255,255,0.05)_30px_60px)]" />
        <div className="relative">
          <div className="text-xs font-semibold tracking-[0.2em] text-white/70 uppercase">{t('join.teamTitle')}</div>
          <div className="mt-4 flex justify-center">
            <TeamCrest team={{ name: invitation.teamName, ...invitation }} size="xl" className="ring-4 ring-white/20" />
          </div>
          <h1 className="mt-4 font-display text-4xl font-extrabold tracking-wide uppercase">{invitation.teamName}</h1>
          <p className="mt-2 text-sm text-white/80">
            {t('join.teamInvitedBy', { coach: invitation.headCoachName, team: invitation.teamName })}
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-4 text-xs text-white/75">
            <span className="inline-flex items-center gap-1.5">
              <Users className="size-3.5" /> {t('join.memberCount', { count: invitation.memberCount })}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Crown className="size-3.5" /> {invitation.headCoachName}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CalendarClock className="size-3.5" /> {t('join.expiresAt', { when: formatDateTime(invitation.expiresAt) })}
            </span>
          </div>
        </div>
      </div>

      <div className="space-y-4 p-6">
        {invitation.isAlreadyMember ? (
          <>
            <p className="text-center text-sm text-muted">{t('join.alreadyMember')}</p>
            <ButtonLink to={paths.team(invitation.teamId)} className="w-full" size="lg">
              {t('join.goToTeam')}
            </ButtonLink>
          </>
        ) : !invitation.isUsable ? (
          <div className="text-center">
            <h2 className="font-display text-xl font-bold uppercase">{t('join.invalidTitle')}</h2>
            <p className="mt-1 text-sm text-muted">{t('join.invalidText')}</p>
          </div>
        ) : !authenticated ? (
          <div className="grid gap-2 sm:grid-cols-2">
            <ButtonLink to={loginWithReturn(here)} size="lg">
              <LogIn /> {t('join.loginToJoin')}
            </ButtonLink>
            <ButtonLink to={loginWithReturn(here, 'register')} size="lg" variant="secondary">
              <UserPlus /> {t('join.registerToJoin')}
            </ButtonLink>
          </div>
        ) : (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={t('join.displayName')} optional optionalLabel={t('common.optional')}>
                <Input
                  value={displayName}
                  placeholder={user?.name || user?.userName || ''}
                  maxLength={64}
                  onChange={(e) => setDisplayName(e.target.value)}
                />
              </Field>
              <Field label={t('join.primaryPosition')} optional optionalLabel={t('common.optional')}>
                <Select value={position} onChange={(e) => setPosition(e.target.value)}>
                  <option value="">{t('common.notSet')}</option>
                  {labels.positions.map((p) => (
                    <option key={p.value} value={p.value}>
                      {p.code} · {p.displayName}
                    </option>
                  ))}
                </Select>
              </Field>
            </div>
            <Button size="lg" className="w-full" onClick={handleAccept} loading={accept.isPending} disabled={!canAccept}>
              <UserPlus /> {accept.isPending ? t('join.accepting') : t('join.accept')}
            </Button>
            {!canAccept && <p className="text-center text-xs text-danger">{t('errors.forbidden')}</p>}
          </>
        )}
      </div>
    </Card>
  );
}
