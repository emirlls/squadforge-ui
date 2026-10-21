import { CalendarDays, Check, Clock, LinkIcon, MapPin, Plus, Swords, Timer } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useParams } from 'react-router';
import { usePermission } from '@/features/auth/queries';
import { useLabels } from '@/features/lookups/queries';
import { TeamCrest } from '@/features/teams/components/TeamCrest';
import { paths } from '@/shared/config/paths';
import { MatchPermissions } from '@/shared/domain/permissions';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { withAlpha } from '@/shared/lib/color';
import { cn } from '@/shared/lib/cn';
import { formatDateTime, formatWeekdayDateTime } from '@/shared/lib/datetime';
import { Button, ButtonLink } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { EmptyState, ErrorState, Skeleton } from '@/shared/ui/States';
import { useAcceptMatchInvitation, useMatchInvitationPreview } from '../queries';

export default function JoinMatchPage() {
  const { t } = useTranslation();
  const { token = '' } = useParams();
  const navigate = useNavigate();
  const labels = useLabels();
  const canAccept = usePermission(MatchPermissions.Accept);
  const preview = useMatchInvitationPreview(token);
  const accept = useAcceptMatchInvitation(token);
  const [teamId, setTeamId] = useState<string | null>(null);
  useDocumentTitle(t('join.matchTitle'));

  if (preview.isPending) return <Skeleton className="h-96" />;
  if (preview.isError) {
    return preview.error.isNotFound ? (
      <EmptyState icon={<LinkIcon />} title={t('join.matchInvalidTitle')} description={t('join.matchInvalidText')} />
    ) : (
      <ErrorState error={preview.error} onRetry={() => preview.refetch()} />
    );
  }

  const invitation = preview.data;
  const selectedTeam = teamId ?? (invitation.eligibleTeams.length === 1 ? invitation.eligibleTeams[0]!.id : null);

  return (
    <Card className="overflow-hidden">
      <div
        className="relative px-6 pt-8 pb-6 text-center text-white"
        style={{ background: `linear-gradient(150deg, ${withAlpha(invitation.homeTeam.primaryColor, 0.95, '#14532d')}, #0b1220 110%)` }}
      >
        <div className="absolute inset-0 bg-[repeating-linear-gradient(90deg,transparent_0_30px,rgba(255,255,255,0.05)_30px_60px)]" />
        <div className="relative">
          <div className="flex items-center justify-center gap-1.5 text-xs font-semibold tracking-[0.2em] text-white/70 uppercase">
            <Swords className="size-3.5" /> {t('join.matchTitle')}
          </div>
          <div className="mt-4 flex justify-center">
            <TeamCrest team={invitation.homeTeam} size="xl" className="ring-4 ring-white/20" />
          </div>
          <h1 className="mt-4 font-display text-3xl font-extrabold tracking-wide uppercase sm:text-4xl">
            {t('join.matchChallenge', { coach: invitation.homeCoachName, team: invitation.homeTeam.name })}
          </h1>
          <div className="mt-4 flex flex-wrap justify-center gap-x-4 gap-y-1.5 text-xs text-white/80">
            <span className="rounded-full bg-white/15 px-2.5 py-0.5 font-medium">{labels.format(invitation.format)}</span>
            <span className="inline-flex items-center gap-1">
              <Timer className="size-3.5" /> {t('common.minutes', { count: invitation.durationMinutes })}
            </span>
            <span className="inline-flex items-center gap-1">
              <CalendarDays className="size-3.5" />
              {invitation.kickoffAt ? formatWeekdayDateTime(invitation.kickoffAt) : t('matches.kickoffTbd')}
            </span>
            {invitation.venue && (
              <span className="inline-flex items-center gap-1">
                <MapPin className="size-3.5" /> {invitation.venue.name}
              </span>
            )}
          </div>
          {invitation.notes && <p className="mx-auto mt-3 max-w-md text-sm text-white/75">{invitation.notes}</p>}
        </div>
      </div>

      <div className="space-y-4 p-6">
        {!invitation.isUsable ? (
          <div className="text-center">
            <h2 className="font-display text-xl font-bold uppercase">{t('join.matchInvalidTitle')}</h2>
            <p className="mt-1 text-sm text-muted">{t('join.matchInvalidText')}</p>
          </div>
        ) : invitation.eligibleTeams.length === 0 ? (
          <div className="space-y-4 text-center">
            <p className="text-sm text-muted">{t('join.noEligibleTeams')}</p>
            <ButtonLink to={paths.teams} variant="secondary">
              <Plus /> {t('teams.create')}
            </ButtonLink>
          </div>
        ) : (
          <>
            <div>
              <div className="mb-2 text-sm font-medium">{t('join.chooseTeam')}</div>
              <div className="grid gap-2">
                {invitation.eligibleTeams.map((team) => {
                  const active = selectedTeam === team.id;
                  return (
                    <button
                      key={team.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setTeamId(team.id)}
                      className={cn(
                        'flex items-center gap-3 rounded-2xl border p-3 text-left transition',
                        active ? 'border-primary bg-primary-soft ring-4 ring-primary-soft' : 'border-border hover:border-border-strong',
                      )}
                    >
                      <TeamCrest team={team} size="md" />
                      <span className="flex-1 font-display text-lg font-bold tracking-wide uppercase">{team.name}</span>
                      {active && <Check className="size-5 text-primary" />}
                    </button>
                  );
                })}
              </div>
            </div>
            <Button
              size="lg"
              className="w-full"
              disabled={!selectedTeam || !canAccept}
              loading={accept.isPending}
              onClick={() =>
                selectedTeam &&
                accept.mutate(selectedTeam, {
                  onSuccess: (match) => navigate(paths.match(selectedTeam, match.id), { replace: true }),
                })
              }
            >
              <Swords /> {t('join.acceptMatch')}
            </Button>
            <p className="flex items-center justify-center gap-1.5 text-xs text-muted">
              <Clock className="size-3.5" /> {t('matches.invitationExpires', { when: formatDateTime(invitation.expiresAt) })}
            </p>
          </>
        )}
      </div>
    </Card>
  );
}
