import { ArrowLeft, Ban, CalendarClock, Flag, Info, Swords, UserPlus, Users } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router';
import { usePermissions } from '@/features/auth/queries';
import { useTeamContext } from '@/features/teams/context';
import { paths } from '@/shared/config/paths';
import { PollStatus } from '@/shared/domain/enums';
import { PollPermissions } from '@/shared/domain/permissions';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { formatDateTime, formatRelative } from '@/shared/lib/datetime';
import { Button, ButtonLink } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { useConfirm } from '@/shared/ui/ConfirmDialog';
import { EmptyState, ErrorState, SectionTitle, Skeleton } from '@/shared/ui/States';
import { AddCandidatesCard } from '../components/AddCandidatesCard';
import { BallotForm } from '../components/BallotForm';
import { ExtendDeadlineDialog } from '../components/ExtendDeadlineDialog';
import { PollPurposeBadge, PollStatusBadge } from '../components/PollBadges';
import { PollResults } from '../components/PollResults';
import { candidatesToRevisit } from '../model/candidates';
import { useCancelPoll, useClosePoll, usePoll, usePollResults } from '../queries';
import type { Poll } from '../types';

function ManageActions({ poll }: { poll: Poll }) {
  const { t } = useTranslation();
  const confirm = useConfirm();
  const close = useClosePoll(poll);
  const cancel = useCancelPoll(poll);

  return (
    <div className="flex flex-wrap gap-2">
      <ExtendDeadlineDialog poll={poll} />
      <Button
        loading={close.isPending}
        onClick={async () => {
          if (await confirm({ title: t('polls.closeTitle'), description: t('polls.closeText'), confirmLabel: t('polls.closeNow') }))
            close.mutate();
        }}
      >
        <Flag /> {t('polls.closeNow')}
      </Button>
      <Button
        variant="danger-ghost"
        loading={cancel.isPending}
        onClick={async () => {
          if (
            await confirm({
              title: t('polls.cancelTitle'),
              description: t('polls.cancelText'),
              confirmLabel: t('polls.cancel'),
              tone: 'danger',
            })
          )
            cancel.mutate();
        }}
      >
        <Ban /> {t('polls.cancel')}
      </Button>
    </div>
  );
}

/** The ballot replaces the previous answers, so a voter can still rate candidates added after they voted. */
function NewCandidatesHint({ poll }: { poll: Poll }) {
  const { t } = useTranslation();
  const { team, myMember } = useTeamContext();
  const added = candidatesToRevisit(poll, team.members, myMember?.id ?? null);
  if (added.length === 0) return null;

  return (
    <p className="-mt-2 mb-4 flex items-center gap-2 text-sm text-info">
      <UserPlus className="size-4 shrink-0" />
      {t('polls.newCandidatesHint', {
        count: added.length,
        names: added.map((c) => c.displayName).join(', '),
      })}
    </p>
  );
}

function PollView({ poll }: { poll: Poll }) {
  const { t } = useTranslation();
  const { team, isHeadCoach, myMember } = useTeamContext();
  const { has } = usePermissions();
  const results = usePollResults(poll);
  useDocumentTitle(poll.title);

  const isOpen = poll.status === PollStatus.Open;
  const canManage = isOpen && isHeadCoach && has(PollPermissions.Manage);
  const canVote = isOpen && poll.canVote && has(PollPermissions.Vote);

  return (
    <div className="space-y-6">
      <div>
        <ButtonLink to={paths.teamPolls(team.id)} variant="ghost" size="sm" className="-ml-2 mb-3">
          <ArrowLeft /> {t('polls.title')}
        </ButtonLink>
        <Card className="p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <PollPurposeBadge purpose={poll.purpose} />
                <PollStatusBadge status={poll.status} />
              </div>
              <h2 className="mt-2 font-display text-3xl font-extrabold tracking-wide uppercase">{poll.title}</h2>
              {poll.description && <p className="mt-1 text-sm text-muted">{poll.description}</p>}
              <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted">
                <span className="inline-flex items-center gap-1.5">
                  <CalendarClock className="size-4" />
                  {isOpen
                    ? `${formatDateTime(poll.closesAt)} · ${t('polls.closesIn', { when: formatRelative(poll.closesAt) })}`
                    : formatDateTime(poll.closedAt ?? poll.closesAt)}
                </span>
                <span className="inline-flex items-center gap-1.5 font-medium text-foreground" aria-live="polite">
                  <Users className="size-4 text-primary" /> {t('common.ballots', { count: poll.ballotCount })}
                </span>
                {poll.matchId && (
                  <Link
                    to={paths.match(team.id, poll.matchId)}
                    className="inline-flex items-center gap-1.5 text-primary hover:underline"
                  >
                    <Swords className="size-4" /> {t('polls.forMatch')}
                  </Link>
                )}
              </div>
            </div>
            {canManage && <ManageActions poll={poll} />}
          </div>
        </Card>
      </div>

      {canManage && <AddCandidatesCard poll={poll} members={team.members} />}

      {poll.status === PollStatus.Cancelled ? (
        <EmptyState icon={<Ban />} title={t('enums.pollStatus.3')} description={t('polls.cancelText')} />
      ) : isOpen ? (
        <>
          {canVote ? (
            <div>
              <SectionTitle>{t('polls.ballot')}</SectionTitle>
              <p className="-mt-1 mb-4 flex items-center gap-2 text-sm text-muted">
                <Info className="size-4 shrink-0" /> {t('polls.ballotHint')}
              </p>
              <NewCandidatesHint poll={poll} />
              <BallotForm poll={poll} myMemberId={myMember?.id ?? null} />
            </div>
          ) : (
            <p className="rounded-xl border border-border bg-surface-2 px-4 py-3 text-sm text-muted">{t('polls.cannotVote')}</p>
          )}
          <p className="text-center text-xs text-subtle">{t('polls.resultsPending')}</p>
        </>
      ) : (
        <div>
          <SectionTitle>{t('polls.results')}</SectionTitle>
          {results.isPending ? (
            <div className="grid gap-4 lg:grid-cols-2">
              <Skeleton className="h-48" />
              <Skeleton className="h-48" />
            </div>
          ) : results.isError ? (
            <ErrorState error={results.error} onRetry={() => results.refetch()} />
          ) : (
            <PollResults result={results.data} />
          )}
        </div>
      )}
    </div>
  );
}

export default function PollDetailPage() {
  const { pollId = '' } = useParams();
  const poll = usePoll(pollId);

  if (poll.isPending) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-36" />
        <Skeleton className="h-64" />
      </div>
    );
  }
  if (poll.isError) return <ErrorState error={poll.error} onRetry={() => poll.refetch()} />;
  return <PollView poll={poll.data} />;
}
