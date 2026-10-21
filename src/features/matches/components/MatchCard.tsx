import { CalendarDays, MapPin } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { useLabels } from '@/features/lookups/queries';
import { TeamCrest } from '@/features/teams/components/TeamCrest';
import { paths } from '@/shared/config/paths';
import { MatchStatus } from '@/shared/domain/enums';
import { formatDayMonth, formatTime, formatWeekdayDateTime } from '@/shared/lib/datetime';
import { cn } from '@/shared/lib/cn';
import type { MatchSummary, MatchTeam } from '../types';
import { MatchStatusBadge } from './MatchStatusBadge';

const Side = ({ team, align, placeholder }: { team: MatchTeam | null; align: 'left' | 'right'; placeholder: string }) => (
  <div className={cn('flex min-w-0 flex-1 items-center gap-3', align === 'right' && 'flex-row-reverse text-right')}>
    {team ? (
      <TeamCrest team={team} size="md" />
    ) : (
      <span className="grid size-11 shrink-0 place-items-center rounded-xl border-2 border-dashed border-border-strong font-display text-lg font-bold text-subtle">
        ?
      </span>
    )}
    <span className="min-w-0 truncate font-display text-lg font-bold tracking-wide uppercase">{team?.name ?? placeholder}</span>
  </div>
);

/** Fixture row: both teams, the score or kick-off, status and venue. */
export const MatchCard = ({ match, teamId }: { match: MatchSummary; teamId: string }) => {
  const { t } = useTranslation();
  const labels = useLabels();
  const played = match.status === MatchStatus.Completed;

  return (
    <Link
      to={paths.match(teamId, match.id)}
      className="block rounded-2xl border border-border bg-surface p-4 shadow-card transition hover:border-border-strong hover:shadow-pop"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
        <div className="flex items-center gap-2">
          <MatchStatusBadge status={match.status} />
          <span className="rounded-md bg-surface-3 px-1.5 py-0.5 font-medium">{labels.format(match.format)}</span>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {match.kickoffAt && (
            <span className="inline-flex items-center gap-1">
              <CalendarDays className="size-3.5" /> {formatWeekdayDateTime(match.kickoffAt)}
            </span>
          )}
          {match.venueName && (
            <span className="inline-flex items-center gap-1">
              <MapPin className="size-3.5" /> {match.venueName}
            </span>
          )}
        </div>
      </div>
      <div className="flex items-center gap-3">
        <Side team={match.homeTeam} align="left" placeholder="" />
        <div className="shrink-0 rounded-xl bg-surface-2 px-3 py-1.5 text-center">
          {played ? (
            <span className="font-display text-2xl font-extrabold tabular">
              {match.homeScore} <span className="text-subtle">-</span> {match.awayScore}
            </span>
          ) : match.kickoffAt ? (
            <span className="block leading-tight">
              <span className="block font-display text-xl font-extrabold tabular">{formatTime(match.kickoffAt)}</span>
              <span className="block text-[10px] font-medium text-muted uppercase">{formatDayMonth(match.kickoffAt)}</span>
            </span>
          ) : (
            <span className="font-display text-lg font-bold text-muted">{t('common.vs')}</span>
          )}
        </div>
        <Side team={match.awayTeam} align="right" placeholder={t('matches.tbd')} />
      </div>
    </Link>
  );
};
