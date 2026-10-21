import { Gauge, History, Star, Trophy } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useLabels } from '@/features/lookups/queries';
import { useMatchStatistics } from '@/features/statistics/queries';
import type { TeamMatchStatistics } from '@/features/statistics/types';
import { TeamCrest } from '@/features/teams/components/TeamCrest';
import { MatchAwardType, MatchOutcome } from '@/shared/domain/enums';
import { formatRating } from '@/shared/lib/format';
import { Badge } from '@/shared/ui/Badge';
import { Card } from '@/shared/ui/Card';
import { ErrorState, SectionTitle, Skeleton } from '@/shared/ui/States';

const outcomeTone = { [MatchOutcome.Win]: 'success', [MatchOutcome.Draw]: 'neutral', [MatchOutcome.Loss]: 'danger' } as const;

function SideStatistics({ side }: { side: TeamMatchStatistics }) {
  const { t } = useTranslation();
  const labels = useLabels();
  const ratings = [...side.playerRatings].sort((a, b) => b.averageScore - a.averageScore);

  return (
    <Card className="p-4">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <TeamCrest team={side.team} size="sm" />
          <span className="truncate font-display text-lg font-bold tracking-wide uppercase">{side.team.name}</span>
        </div>
        {side.outcome && <Badge tone={outcomeTone[side.outcome]}>{t(`enums.outcome.${side.outcome}`)}</Badge>}
      </div>

      <div className="mb-4 grid grid-cols-2 gap-2">
        <div className="rounded-xl bg-surface-2 p-3">
          <div className="flex items-center gap-1.5 text-xs text-muted">
            <Gauge className="size-3.5" /> {t('matches.teamStrength')}
          </div>
          <div className="mt-1 font-display text-2xl font-bold tabular">{formatRating(side.teamStrength)}</div>
        </div>
        <div className="rounded-xl bg-surface-2 p-3">
          <div className="flex items-center gap-1.5 text-xs text-muted">
            <Star className="size-3.5" /> {t('matches.averageRating')}
          </div>
          <div className="mt-1 font-display text-2xl font-bold tabular">{formatRating(side.averageTeamRating)}</div>
        </div>
      </div>

      <div className="mb-1.5 text-xs font-semibold tracking-wide text-muted uppercase">{t('matches.awards')}</div>
      {side.awards.length ? (
        <ul className="mb-4 space-y-1.5">
          {side.awards.map((award) => (
            <li key={award.questionId} className="flex items-center gap-2.5 rounded-xl border border-border px-3 py-2">
              <Trophy className="size-4 shrink-0 text-warning" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium">
                  {award.awardType === MatchAwardType.Custom ? award.title : labels.award(award.awardType)}
                </span>
                <span className="block truncate text-xs text-muted">
                  {award.winners.map((w) => w.displayName).join(', ') || '—'}
                </span>
              </span>
              <span className="text-xs text-subtle tabular">{t('common.votes', { count: award.totalVotes })}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mb-4 text-sm text-muted">{t('matches.noAwards')}</p>
      )}

      {ratings.length > 0 && (
        <>
          <div className="mb-1.5 text-xs font-semibold tracking-wide text-muted uppercase">{t('matches.playerRatings')}</div>
          <ol className="space-y-1.5">
            {ratings.map((rating, index) => (
              <li key={rating.teamMemberId} className="grid grid-cols-[1.25rem_1fr_auto] items-center gap-2 text-sm">
                <span className="text-xs font-bold text-subtle tabular">{index + 1}</span>
                <div className="min-w-0">
                  <div className="truncate">{rating.displayName}</div>
                  <div className="mt-0.5 h-1.5 overflow-hidden rounded-full bg-surface-3">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-primary to-accent"
                      style={{ width: `${rating.averageScore * 10}%` }}
                    />
                  </div>
                </div>
                <span className="font-display text-lg font-bold tabular">{formatRating(rating.averageScore)}</span>
              </li>
            ))}
          </ol>
        </>
      )}
    </Card>
  );
}

export function MatchStatsPanel({ matchId }: { matchId: string }) {
  const { t } = useTranslation();
  const statistics = useMatchStatistics(matchId);

  return (
    <div>
      <SectionTitle>{t('matches.statistics')}</SectionTitle>
      {statistics.isPending ? (
        <div className="grid gap-4 md:grid-cols-2">
          <Skeleton className="h-72" />
          <Skeleton className="h-72" />
        </div>
      ) : statistics.isError ? (
        <ErrorState error={statistics.error} onRetry={() => statistics.refetch()} />
      ) : (
        <div className="space-y-4">
          {statistics.data.headToHead && statistics.data.headToHead.played > 0 && (
            <div className="flex items-center gap-3 rounded-2xl border border-border bg-surface px-4 py-3 text-sm">
              <History className="size-4 text-primary" />
              <span className="font-medium">{t('matches.headToHead')}</span>
              <span className="text-muted">
                {t('matches.headToHeadSummary', {
                  played: statistics.data.headToHead.played,
                  home: statistics.data.headToHead.homeTeamWins,
                  draws: statistics.data.headToHead.draws,
                  away: statistics.data.headToHead.awayTeamWins,
                })}
              </span>
            </div>
          )}
          <div className="grid gap-4 md:grid-cols-2">
            <SideStatistics side={statistics.data.home} />
            {statistics.data.away && <SideStatistics side={statistics.data.away} />}
          </div>
        </div>
      )}
    </div>
  );
}
