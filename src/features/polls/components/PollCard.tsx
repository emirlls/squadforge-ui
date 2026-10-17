import { ChevronRight, Users } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { paths } from '@/shared/config/paths';
import { PollStatus } from '@/shared/domain/enums';
import { formatRelative } from '@/shared/lib/datetime';
import type { PollSummary } from '../types';
import { PollPurposeIcon, PollStatusBadge, VotedMark } from './PollBadges';

export const PollCard = ({ poll }: { poll: PollSummary }) => {
  const { t } = useTranslation();
  const open = poll.status === PollStatus.Open;

  return (
    <Link
      to={paths.poll(poll.teamId, poll.id)}
      className="group flex items-center gap-4 rounded-2xl border border-border bg-surface p-4 shadow-card transition hover:border-border-strong hover:shadow-pop"
    >
      <PollPurposeIcon purpose={poll.purpose} />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="truncate font-semibold">{poll.title}</h3>
          <PollStatusBadge status={poll.status} />
          {open && <VotedMark voted={poll.hasVoted} />}
        </div>
        <div className="mt-1 flex flex-wrap gap-x-4 gap-y-0.5 text-xs text-muted">
          <span>
            {open
              ? t('polls.closesIn', { when: formatRelative(poll.closesAt) })
              : t('polls.closedAt', { when: formatRelative(poll.closedAt ?? poll.closesAt) })}
          </span>
          <span>{t('polls.questionsCount', { count: poll.questionCount })}</span>
          <span>{t('polls.candidatesCount', { count: poll.candidateCount })}</span>
          <span className="inline-flex items-center gap-1">
            <Users className="size-3" /> {t('common.ballots', { count: poll.ballotCount })}
          </span>
        </div>
      </div>
      <ChevronRight className="size-5 shrink-0 text-subtle transition group-hover:translate-x-0.5 group-hover:text-primary" />
    </Link>
  );
};
