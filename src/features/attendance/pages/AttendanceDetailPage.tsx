import { ArrowLeft, Ban, CalendarClock, Info, Swords, UserCheck, Users } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router';
import { usePermissions } from '@/features/auth/queries';
import { useTeamContext } from '@/features/teams/context';
import { paths } from '@/shared/config/paths';
import { AttendancePollPermissions } from '@/shared/domain/permissions';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { useNow } from '@/shared/hooks/useNow';
import { formatRelative, formatWeekdayDateTime, parseApiDate } from '@/shared/lib/datetime';
import { Badge } from '@/shared/ui/Badge';
import { Button, ButtonLink } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { useConfirm } from '@/shared/ui/ConfirmDialog';
import { ErrorState, SectionTitle, Skeleton } from '@/shared/ui/States';
import { AddInviteesDialog } from '../components/AddInviteesDialog';
import { AnswerButtons } from '../components/AnswerButtons';
import { AttendanceMemberGroups } from '../components/AttendanceMemberGroups';
import { AttendanceTally } from '../components/AttendanceTally';
import { useAttendancePoll, useCancelAttendancePoll } from '../queries';
import type { AttendancePoll } from '../types';

function CancelPollButton({ poll }: { poll: AttendancePoll }) {
  const { t } = useTranslation();
  const confirm = useConfirm();
  const cancel = useCancelAttendancePoll(poll);

  return (
    <Button
      variant="danger-ghost"
      loading={cancel.isPending}
      onClick={async () => {
        if (
          await confirm({
            title: t('attendance.cancelTitle'),
            description: t('attendance.cancelText'),
            confirmLabel: t('attendance.cancel'),
            tone: 'danger',
          })
        )
          cancel.mutate();
      }}
    >
      <Ban /> {t('attendance.cancel')}
    </Button>
  );
}

function PollView({ poll }: { poll: AttendancePoll }) {
  const { t } = useTranslation();
  const { team, isHeadCoach, myMember } = useTeamContext();
  const { has } = usePermissions();
  const now = useNow(15_000);
  useDocumentTitle(poll.title);

  // Answers (and changes to the poll) are accepted until the start time.
  const answerable = !poll.isCancelled && (parseApiDate(poll.startsAt)?.getTime() ?? 0) > now;
  const canManage = answerable && isHeadCoach && has(AttendancePollPermissions.Manage);
  const canAnswer = answerable && poll.canRespond && has(AttendancePollPermissions.Respond);
  const isAsked = poll.members.some((m) => m.teamMemberId === myMember?.id);
  const note = poll.isCancelled
    ? t('attendance.cancelledText')
    : !answerable
      ? t('attendance.closed')
      : !isAsked
        ? t('attendance.notInvited')
        : null;

  return (
    <div className="space-y-6">
      <div>
        <ButtonLink to={paths.teamAttendance(team.id)} variant="ghost" size="sm" className="-ml-2 mb-3">
          <ArrowLeft /> {t('attendance.title')}
        </ButtonLink>
        <Card className="p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                {poll.matchId && (
                  <Badge tone="info">
                    <Swords /> {t('attendance.forMatch')}
                  </Badge>
                )}
                <Badge tone="outline">
                  {poll.isForWholeTeam ? <Users /> : <UserCheck />}
                  {t(poll.isForWholeTeam ? 'attendance.wholeTeam' : 'attendance.selectedPlayers')}
                </Badge>
                {poll.isCancelled && (
                  <Badge>
                    <Ban /> {t('attendance.cancelled')}
                  </Badge>
                )}
              </div>
              <h2 className="mt-2 font-display text-3xl font-extrabold tracking-wide uppercase">
                {poll.title}
              </h2>
              {poll.description && (
                <p className="mt-1 text-sm whitespace-pre-line text-muted">{poll.description}</p>
              )}
              <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted">
                <span className="inline-flex items-center gap-1.5">
                  <CalendarClock className="size-4" />
                  <time dateTime={poll.startsAt}>{formatWeekdayDateTime(poll.startsAt)}</time> ·{' '}
                  {formatRelative(poll.startsAt)}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Users className="size-4" /> {t('common.members', { count: poll.members.length })}
                </span>
                {poll.matchId && (
                  <Link
                    to={paths.match(team.id, poll.matchId)}
                    className="inline-flex items-center gap-1.5 text-primary hover:underline"
                  >
                    <Swords className="size-4" /> {t('attendance.goToMatch')}
                  </Link>
                )}
              </div>
            </div>
            {canManage && (
              <div className="flex flex-wrap gap-2">
                {!poll.isForWholeTeam && <AddInviteesDialog poll={poll} team={team} />}
                <CancelPollButton poll={poll} />
              </div>
            )}
          </div>
          <AttendanceTally counts={poll.counts} className="mt-5" />
        </Card>
      </div>

      {canAnswer ? (
        <Card className="p-5">
          <SectionTitle>{t('attendance.myAnswer')}</SectionTitle>
          <AnswerButtons poll={poll} />
          <p className="mt-3 flex items-center gap-2 text-xs text-muted">
            <Info className="size-4 shrink-0" /> {t('attendance.changeHint')}
          </p>
        </Card>
      ) : (
        note && (
          <p className="rounded-xl border border-border bg-surface-2 px-4 py-3 text-sm text-muted">{note}</p>
        )
      )}

      <div>
        <SectionTitle>{t('attendance.responses')}</SectionTitle>
        <AttendanceMemberGroups members={poll.members} />
      </div>
    </div>
  );
}

export default function AttendanceDetailPage() {
  const { pollId = '' } = useParams();
  const poll = useAttendancePoll(pollId);

  if (poll.isPending) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-44" />
        <Skeleton className="h-28" />
        <div className="grid gap-4 md:grid-cols-2">
          <Skeleton className="h-48" />
          <Skeleton className="h-48" />
        </div>
      </div>
    );
  }
  if (poll.isError) return <ErrorState error={poll.error} onRetry={() => poll.refetch()} />;
  return <PollView poll={poll.data} />;
}
