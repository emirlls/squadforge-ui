import { ArrowLeft, CheckCheck, Hourglass, Link2, NotebookText, RefreshCw, Vote } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router';
import { MatchAttendanceCard } from '@/features/attendance/components/MatchAttendanceCard';
import { usePermissions } from '@/features/auth/queries';
import { CreateMatchReviewDialog } from '@/features/polls/components/CreateMatchReviewDialog';
import { PollCard } from '@/features/polls/components/PollCard';
import { usePolls } from '@/features/polls/queries';
import { MatchPredictionCard } from '@/features/predictions/components/MatchPredictionCard';
import { hasPredictions } from '@/features/predictions/model/predictions';
import { useTeamContext } from '@/features/teams/context';
import { paths } from '@/shared/config/paths';
import { MatchSide, MatchStatus } from '@/shared/domain/enums';
import {
  AttendancePollPermissions,
  MatchPermissions,
  PollPermissions,
  ScorePredictionPermissions,
  StatisticsPermissions,
} from '@/shared/domain/permissions';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { formatRelative } from '@/shared/lib/datetime';
import { shareLinks } from '@/shared/lib/links';
import { Button, ButtonLink } from '@/shared/ui/Button';
import { Card, CardContent, CardHeader } from '@/shared/ui/Card';
import { useConfirm } from '@/shared/ui/ConfirmDialog';
import { CopyField } from '@/shared/ui/CopyField';
import { ErrorState, SectionTitle, Skeleton } from '@/shared/ui/States';
import {
  CancelMatchDialog,
  EditMatchDetailsDialog,
  SubmitResultDialog,
  SubmitTeamSheetDialog,
} from '../components/MatchDialogs';
import { MatchStatsPanel } from '../components/MatchStatsPanel';
import { Scoreboard } from '../components/Scoreboard';
import { TeamSheetColumn } from '../components/TeamSheets';
import { useConfirmMatchResult, useMatch, useRenewMatchInvitation } from '../queries';
import type { Match } from '../types';
import { canCancel, canEditDetails, canReportResult, myTeamOf } from '../utils';

function InvitationCard({ match }: { match: Match }) {
  const { t } = useTranslation();
  const renew = useRenewMatchInvitation(match.id);
  const invitation = match.invitation!;
  const link = shareLinks.matchInvitation(invitation.token);

  return (
    <Card className="border-warning/40">
      <CardHeader
        icon={<Link2 />}
        title={t('matches.invitation')}
        description={
          invitation.isUsable
            ? `${t('matches.invitationText')} ${t('matches.invitationExpires', { when: formatRelative(invitation.expiresAt) })}`
            : t('matches.invitationExpired')
        }
        actions={
          <Button size="sm" variant="secondary" loading={renew.isPending} onClick={() => renew.mutate(null)}>
            <RefreshCw /> {t('matches.renewInvitation')}
          </Button>
        }
      />
      <CardContent>
        {invitation.isUsable && (
          <CopyField value={link} shareText={t('matches.shareText', { team: match.homeTeam.name, link })} />
        )}
      </CardContent>
    </Card>
  );
}

function ResultCard({ match }: { match: Match }) {
  const { t } = useTranslation();
  const confirm = useConfirm();
  const confirmResult = useConfirmMatchResult(match.id);
  const myTeam = myTeamOf(match);
  const pending = match.pendingResult;
  const proposedByMe = !!pending && pending.proposedByTeamId === myTeam?.id;

  if (match.status === MatchStatus.ResultPending && pending) {
    return (
      <Card className="border-warning/40 p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <Hourglass className="size-5 text-warning" />
            <div>
              <div className="font-semibold">
                {t('matches.pendingResult')}: {pending.homeScore} - {pending.awayScore}
              </div>
              <div className="text-sm text-muted">
                {proposedByMe
                  ? t('matches.waitingConfirmation')
                  : t('matches.confirmResultText', { home: pending.homeScore, away: pending.awayScore })}
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <SubmitResultDialog match={match} label={t('matches.disputeResult')} />
            {!proposedByMe && (
              <Button
                size="sm"
                loading={confirmResult.isPending}
                onClick={async () => {
                  if (
                    await confirm({
                      title: t('matches.confirmResult'),
                      description: t('matches.confirmResultText', { home: pending.homeScore, away: pending.awayScore }),
                      confirmLabel: t('matches.confirmResult'),
                    })
                  )
                    confirmResult.mutate();
                }}
              >
                <CheckCheck /> {t('matches.confirmResult')}
              </Button>
            )}
          </div>
        </div>
      </Card>
    );
  }

  return null;
}

function MatchView({ match }: { match: Match }) {
  const { t } = useTranslation();
  const { team, isHeadCoach } = useTeamContext();
  const { has } = usePermissions();
  const polls = usePolls(team.id, { matchId: match.id, maxResultCount: 20 }, has(PollPermissions.Default));
  useDocumentTitle(`${match.homeTeam.name} ${t('common.vs')} ${match.awayTeam?.name ?? '?'}`);

  const mySide = match.mySide;
  const isHome = mySide === MatchSide.Home;
  const canUpdate = match.canManage && has(MatchPermissions.Update);
  const sheetEditable =
    canUpdate && (match.status === MatchStatus.AwaitingOpponent || match.status === MatchStatus.Scheduled);
  const completed = match.status === MatchStatus.Completed;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <ButtonLink to={paths.teamMatches(team.id)} variant="ghost" size="sm" className="-ml-2">
          <ArrowLeft /> {t('matches.title')}
        </ButtonLink>
        <div className="flex flex-wrap gap-2">
          {canEditDetails(match) && has(MatchPermissions.Update) && (
            <EditMatchDetailsDialog match={match} cityCode={team.cityCode} />
          )}
          {canReportResult(match) && has(MatchPermissions.Result) && match.status === MatchStatus.Scheduled && (
            <SubmitResultDialog match={match} />
          )}
          {canCancel(match) && has(MatchPermissions.Cancel) && <CancelMatchDialog match={match} />}
        </div>
      </div>

      <Scoreboard match={match} />

      {match.status === MatchStatus.AwaitingOpponent && match.invitation && isHome && match.canManage && (
        <InvitationCard match={match} />
      )}

      {has(MatchPermissions.Result) && match.canManage && <ResultCard match={match} />}

      {match.status === MatchStatus.Cancelled && match.cancellationReason && (
        <p className="rounded-xl border border-border bg-surface-2 px-4 py-3 text-sm text-muted">
          {t('matches.cancelledReason', { reason: match.cancellationReason })}
        </p>
      )}

      {match.notes && (
        <Card className="flex gap-3 p-4">
          <NotebookText className="mt-0.5 size-4 shrink-0 text-primary" />
          <p className="text-sm whitespace-pre-line">{match.notes}</p>
        </Card>
      )}

      {has(AttendancePollPermissions.Default) && <MatchAttendanceCard match={match} />}

      {has(ScorePredictionPermissions.Default) && hasPredictions(match.status) && (
        <MatchPredictionCard match={match} />
      )}

      <div>
        <SectionTitle>{t('matches.teamSheets')}</SectionTitle>
        <div className="grid gap-4 md:grid-cols-2">
          <TeamSheetColumn
            team={match.homeTeam}
            sheet={match.homeTeamSheet}
            action={sheetEditable && isHome ? <SubmitTeamSheetDialog match={match} teamId={team.id} /> : undefined}
          />
          <TeamSheetColumn
            team={match.awayTeam}
            sheet={match.awayTeamSheet}
            action={
              sheetEditable && mySide === MatchSide.Away ? <SubmitTeamSheetDialog match={match} teamId={team.id} /> : undefined
            }
          />
        </div>
      </div>

      {completed && has(StatisticsPermissions.Default) && <MatchStatsPanel matchId={match.id} />}

      {completed && has(PollPermissions.Default) && (
        <div>
          <SectionTitle
            action={
              isHeadCoach && has(PollPermissions.Create) && mySide ? <CreateMatchReviewDialog match={match} team={team} /> : undefined
            }
          >
            <span className="inline-flex items-center gap-2">
              <Vote className="size-5 text-primary" /> {t('matches.polls')}
            </span>
          </SectionTitle>
          {polls.data?.items.length ? (
            <div className="space-y-3">
              {polls.data.items.map((poll) => (
                <PollCard key={poll.id} poll={poll} />
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted">{t('matches.noPolls')}</p>
          )}
        </div>
      )}
    </div>
  );
}

export default function MatchDetailPage() {
  const { matchId = '' } = useParams();
  const match = useMatch(matchId);

  if (match.isPending) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-72" />
        <div className="grid gap-4 md:grid-cols-2">
          <Skeleton className="h-48" />
          <Skeleton className="h-48" />
        </div>
      </div>
    );
  }
  if (match.isError) return <ErrorState error={match.error} onRetry={() => match.refetch()} />;
  return <MatchView match={match.data} />;
}
