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
import { Scoreline } from './Scoreline';

type FixtureLayout = 'row' | 'stacked';

const Side = ({
  team,
  align,
  placeholder,
  layout,
  mine,
}: {
  team: MatchTeam | null;
  align: 'left' | 'right';
  placeholder: string;
  layout: FixtureLayout;
  mine: boolean;
}) => {
  const { t } = useTranslation();
  return (
    <div
      className={cn(
        'flex min-w-0 flex-1 items-center',
        layout === 'row'
          ? cn('gap-3', align === 'right' && 'flex-row-reverse text-right')
          : 'flex-col gap-2 text-center',
      )}
    >
      {team ? (
        <TeamCrest
          team={team}
          size="md"
          className={cn(mine && 'ring-2 ring-primary ring-offset-2 ring-offset-surface')}
        />
      ) : (
        <span className="grid size-11 shrink-0 place-items-center rounded-xl border-2 border-dashed border-border-strong font-display text-lg font-bold text-subtle">
          ?
        </span>
      )}
      <div className="min-w-0 max-w-full">
        <span
          className={cn(
            'block truncate font-display font-bold tracking-wide uppercase',
            layout === 'row' ? 'text-lg' : 'text-base leading-tight',
            mine && 'text-primary',
          )}
        >
          {team?.name ?? placeholder}
        </span>
        {mine && (
          <span className="block text-[10px] font-semibold tracking-wide text-primary uppercase">
            {t('matches.mySide')}
          </span>
        )}
      </div>
    </div>
  );
};

/** Status, format, kick-off and venue of a fixture. */
export const MatchMeta = ({ match, className }: { match: MatchSummary; className?: string }) => {
  const labels = useLabels();
  return (
    <div className={cn('flex flex-wrap items-center justify-between gap-2 text-xs text-muted', className)}>
      <div className="flex items-center gap-2">
        <MatchStatusBadge status={match.status} />
        <span className="rounded-md bg-surface-3 px-1.5 py-0.5 font-medium">
          {labels.format(match.format)}
        </span>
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
  );
};

/**
 * Both teams with the final score, or the kick-off, between them. `row` puts crest and name side by side, `stacked`
 * puts the name under the crest (more room for names on narrow cards); `myTeamId` marks the user's side.
 */
export const MatchFixture = ({
  match,
  layout = 'row',
  myTeamId,
}: {
  match: MatchSummary;
  layout?: FixtureLayout;
  myTeamId?: string;
}) => {
  const { t } = useTranslation();
  const played = match.status === MatchStatus.Completed;
  const side = (team: MatchTeam | null, align: 'left' | 'right', placeholder: string) => (
    <Side
      team={team}
      align={align}
      placeholder={placeholder}
      layout={layout}
      mine={!!team && team.id === myTeamId}
    />
  );

  return (
    <div className="flex items-center gap-3">
      {side(match.homeTeam, 'left', '')}
      <div className="shrink-0 rounded-xl bg-surface-2 px-3 py-1.5 text-center">
        {played ? (
          <Scoreline home={match.homeScore} away={match.awayScore} className="text-2xl" />
        ) : match.kickoffAt ? (
          <span className="block leading-tight">
            <span className="block font-display text-xl font-extrabold tabular">
              {formatTime(match.kickoffAt)}
            </span>
            <span className="block text-[10px] font-medium text-muted uppercase">
              {formatDayMonth(match.kickoffAt)}
            </span>
          </span>
        ) : (
          <span className="font-display text-lg font-bold text-muted">{t('common.vs')}</span>
        )}
      </div>
      {side(match.awayTeam, 'right', t('matches.tbd'))}
    </div>
  );
};

/** Fixture row: both teams, the score or kick-off, status and venue. */
export const MatchCard = ({ match, teamId }: { match: MatchSummary; teamId: string }) => (
  <Link
    to={paths.match(teamId, match.id)}
    className="block rounded-2xl border border-border bg-surface p-4 shadow-card transition hover:border-border-strong hover:shadow-pop"
  >
    <MatchMeta match={match} className="mb-3" />
    <MatchFixture match={match} />
  </Link>
);
