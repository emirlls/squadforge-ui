import { CalendarDays, Clock, ExternalLink, MapPin, Timer } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useLabels } from '@/features/lookups/queries';
import { TeamCrest } from '@/features/teams/components/TeamCrest';
import { MatchSide, MatchStatus } from '@/shared/domain/enums';
import { useNow } from '@/shared/hooks/useNow';
import { withAlpha } from '@/shared/lib/color';
import { formatRelative, formatTime, formatWeekdayDateTime, parseApiDate } from '@/shared/lib/datetime';
import { shareLinks } from '@/shared/lib/links';
import { cn } from '@/shared/lib/cn';
import type { Match, MatchTeam } from '../types';
import { MatchStatusBadge } from './MatchStatusBadge';

const TeamSide = ({ team, mine, label }: { team: MatchTeam | null; mine: boolean; label: string }) => {
  const { t } = useTranslation();
  return (
    <div className="flex min-w-0 flex-1 flex-col items-center gap-3 text-center">
      {team ? (
        <TeamCrest team={team} size="xl" className="ring-4 ring-white/15" />
      ) : (
        <span className="grid size-24 place-items-center rounded-3xl border-2 border-dashed border-white/40 font-display text-4xl font-bold text-white/60">
          ?
        </span>
      )}
      <div className="min-w-0">
        <div className="truncate font-display text-xl font-extrabold tracking-wide uppercase sm:text-2xl">
          {team?.name ?? t('matches.awaitingOpponent')}
        </div>
        <div className="mt-0.5 text-xs font-medium tracking-wide text-white/60 uppercase">
          {label}
          {mine && <span className="ml-1.5 rounded bg-white/20 px-1.5 py-0.5 text-white">{t('matches.mySide')}</span>}
        </div>
      </div>
    </div>
  );
};

export function Scoreboard({ match }: { match: Match }) {
  const { t } = useTranslation();
  const labels = useLabels();
  const now = useNow();
  const kickoff = parseApiDate(match.kickoffAt);
  const upcoming = kickoff && kickoff.getTime() > now;

  let center;
  if (match.status === MatchStatus.Completed) {
    center = (
      <div className="font-display text-6xl font-extrabold tabular sm:text-7xl">
        {match.homeScore}
        <span className="mx-2 text-white/40">-</span>
        {match.awayScore}
      </div>
    );
  } else if (match.status === MatchStatus.ResultPending && match.pendingResult) {
    center = (
      <div>
        <div className="font-display text-5xl font-extrabold text-white/80 tabular sm:text-6xl">
          {match.pendingResult.homeScore}
          <span className="mx-2 text-white/40">-</span>
          {match.pendingResult.awayScore}
        </div>
        <div className="mt-1 text-xs font-semibold tracking-wide text-amber-300 uppercase">{t('matches.pendingResult')}</div>
      </div>
    );
  } else if (kickoff) {
    center = (
      <div>
        <div className="font-display text-5xl font-extrabold tabular sm:text-6xl">{formatTime(kickoff)}</div>
        {upcoming && (
          <div className="mt-1 text-xs font-semibold tracking-wide text-white/70 uppercase">
            {t('matches.countdown', { when: formatRelative(kickoff) })}
          </div>
        )}
      </div>
    );
  } else {
    center = <div className="font-display text-5xl font-extrabold text-white/60">{t('common.vs').toUpperCase()}</div>;
  }

  return (
    <section
      className="relative overflow-hidden rounded-3xl border border-border text-white"
      style={{
        background: `linear-gradient(100deg, ${withAlpha(match.homeTeam.primaryColor, 0.95, '#14532d')} 0%, #0b1220 50%, ${withAlpha(
          match.awayTeam?.primaryColor,
          0.95,
          '#1e293b',
        )} 100%)`,
      }}
    >
      <div className="absolute inset-0 bg-[repeating-linear-gradient(90deg,transparent_0_40px,rgba(255,255,255,0.04)_40px_80px)]" />
      <div className="relative p-5 sm:p-8">
        <div className="mb-6 flex flex-wrap items-center justify-center gap-2">
          <MatchStatusBadge status={match.status} />
          <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-xs font-medium">{labels.format(match.format)}</span>
          <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 text-xs font-medium">
            <Timer className="size-3" /> {t('common.minutes', { count: match.durationMinutes })}
          </span>
        </div>
        <div className="flex items-center gap-3 sm:gap-8">
          <TeamSide team={match.homeTeam} mine={match.mySide === MatchSide.Home} label={t('matches.homeTeam')} />
          <div className={cn('shrink-0 text-center')}>{center}</div>
          <TeamSide team={match.awayTeam} mine={match.mySide === MatchSide.Away} label={t('matches.awayTeam')} />
        </div>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-white/80">
          <span className="inline-flex items-center gap-1.5">
            {kickoff ? <CalendarDays className="size-4" /> : <Clock className="size-4" />}
            {kickoff ? formatWeekdayDateTime(kickoff) : t('matches.kickoffTbd')}
          </span>
          {match.venue && (
            <a
              href={shareLinks.map(match.venue)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-white hover:underline"
            >
              <MapPin className="size-4" /> {match.venue.name}
              {match.venue.address && <span className="text-white/60">· {match.venue.address}</span>}
              <ExternalLink className="size-3.5" />
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
