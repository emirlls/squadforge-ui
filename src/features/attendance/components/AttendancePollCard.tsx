import { Ban, ChevronRight, Swords } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { usePermissions } from '@/features/auth/queries';
import { paths } from '@/shared/config/paths';
import { AttendancePollPermissions } from '@/shared/domain/permissions';
import { formatDayMonth, formatRelative, formatTime, formatWeekdayDateTime } from '@/shared/lib/datetime';
import { Badge } from '@/shared/ui/Badge';
import type { AttendancePollSummary } from '../types';
import { AnswerButtons } from './AnswerButtons';
import { AttendanceTally } from './AttendanceTally';

/**
 * Poll row: when the game starts, the counts and, while the caller can answer, the answer buttons. The title link
 * stretches over the card, so the body opens the poll; the buttons sit above it.
 */
export const AttendancePollCard = ({ poll }: { poll: AttendancePollSummary }) => {
  const { t } = useTranslation();
  const { has } = usePermissions();
  const canAnswer = poll.canRespond && has(AttendancePollPermissions.Respond);

  return (
    <article className="group relative rounded-2xl border border-border bg-surface p-4 shadow-card transition hover:border-border-strong hover:shadow-pop">
      <div className="flex items-start gap-3.5">
        <time
          dateTime={poll.startsAt}
          title={formatWeekdayDateTime(poll.startsAt)}
          className="shrink-0 rounded-xl bg-surface-2 px-2.5 py-1.5 text-center leading-tight"
        >
          <span className="block font-display text-xl font-extrabold tabular">
            {formatTime(poll.startsAt)}
          </span>
          <span className="block text-[10px] font-medium text-muted uppercase">
            {formatDayMonth(poll.startsAt)}
          </span>
        </time>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="min-w-0 truncate font-semibold">
              <Link
                to={paths.teamAttendancePoll(poll.teamId, poll.id)}
                className="after:absolute after:inset-0 after:rounded-2xl"
              >
                {poll.title}
              </Link>
            </h3>
            {poll.matchId && (
              <Badge tone="info">
                <Swords /> {t('attendance.forMatch')}
              </Badge>
            )}
            {poll.isCancelled && (
              <Badge>
                <Ban /> {t('attendance.cancelled')}
              </Badge>
            )}
          </div>
          <p className="mt-0.5 text-xs text-muted">{formatRelative(poll.startsAt)}</p>
        </div>
        <ChevronRight className="mt-1 size-5 shrink-0 text-subtle transition group-hover:translate-x-0.5 group-hover:text-primary" />
      </div>
      <AttendanceTally counts={poll.counts} className="mt-3" />
      {canAnswer && <AnswerButtons poll={poll} className="relative mt-3" />}
    </article>
  );
};
