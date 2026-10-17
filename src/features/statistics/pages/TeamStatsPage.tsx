import { ArrowDownWideNarrow, Award, Crown, Gauge, Goal, Shield, Target, TrendingUp, Trophy } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useLabels } from '@/features/lookups/queries';
import { useTeamContext } from '@/features/teams/context';
import { MatchAwardType } from '@/shared/domain/enums';
import { cn } from '@/shared/lib/cn';
import { formatRelative } from '@/shared/lib/datetime';
import { formatPercent, formatRating } from '@/shared/lib/format';
import { Avatar } from '@/shared/ui/Avatar';
import { Card } from '@/shared/ui/Card';
import { StatTile } from '@/shared/ui/StatTile';
import { EmptyState, ErrorState, SectionTitle, Skeleton } from '@/shared/ui/States';
import { FormStrip } from '../components/FormStrip';
import { useTeamStatistics } from '../queries';
import type { PlayerStatistics } from '../types';

type SortKey = 'overallRating' | 'appearances' | 'starts' | 'awards' | 'manOfTheMatchAwards' | 'averageMatchRating';

function PlayersTable({ players }: { players: PlayerStatistics[] }) {
  const { t } = useTranslation();
  const labels = useLabels();
  const [sort, setSort] = useState<SortKey>('overallRating');
  const sorted = useMemo(
    () => [...players].sort((a, b) => (b[sort] ?? -1) - (a[sort] ?? -1)),
    [players, sort],
  );

  const columns: { key: SortKey; label: string }[] = [
    { key: 'overallRating', label: t('teams.squad.overall') },
    { key: 'appearances', label: t('stats.appearances') },
    { key: 'starts', label: t('stats.starts') },
    { key: 'awards', label: t('stats.awards') },
    { key: 'manOfTheMatchAwards', label: t('stats.motm') },
    { key: 'averageMatchRating', label: t('stats.avgMatchRating') },
  ];

  return (
    <Card className="overflow-hidden">
      <div className="scrollbar-thin overflow-x-auto">
        <table className="w-full min-w-[40rem] text-sm">
          <thead>
            <tr className="border-b border-border bg-surface-2/60 text-xs text-muted uppercase">
              <th className="px-4 py-3 text-left font-semibold">{t('stats.player')}</th>
              {columns.map((column) => (
                <th key={column.key} className="px-3 py-3 text-right font-semibold">
                  <button
                    type="button"
                    onClick={() => setSort(column.key)}
                    className={cn(
                      'inline-flex items-center gap-1 uppercase transition hover:text-foreground',
                      sort === column.key && 'text-primary',
                    )}
                  >
                    {column.label}
                    {sort === column.key && <ArrowDownWideNarrow className="size-3.5" />}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {sorted.map((player) => (
              <tr key={player.teamMemberId} className="transition hover:bg-surface-2/60">
                <td className="px-4 py-2.5">
                  <div className="flex items-center gap-2.5">
                    <Avatar name={player.displayName} size="sm" />
                    <div className="min-w-0">
                      <div className="truncate font-medium">{player.displayName}</div>
                      <div className="text-xs text-muted">
                        {player.shirtNumber != null && <span className="mr-2">#{player.shirtNumber}</span>}
                        {labels.positionCode(player.primaryPosition)}
                      </div>
                    </div>
                  </div>
                </td>
                <td className="px-3 text-right font-display text-lg font-bold tabular">{formatRating(player.overallRating)}</td>
                <td className="px-3 text-right tabular">{player.appearances}</td>
                <td className="px-3 text-right tabular">{player.starts}</td>
                <td className="px-3 text-right tabular">{player.awards}</td>
                <td className="px-3 text-right tabular">
                  {player.manOfTheMatchAwards > 0 ? (
                    <span className="inline-flex items-center gap-1 font-semibold text-warning">
                      <Crown className="size-3.5" /> {player.manOfTheMatchAwards}
                    </span>
                  ) : (
                    0
                  )}
                </td>
                <td className="px-3 text-right tabular">
                  {formatRating(player.averageMatchRating)}
                  {player.ratedMatches > 0 && <span className="ml-1 text-xs text-subtle">({player.ratedMatches})</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

export default function TeamStatsPage() {
  const { t } = useTranslation();
  const labels = useLabels();
  const { team } = useTeamContext();
  const statistics = useTeamStatistics(team.id);

  if (statistics.isPending) {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
          {Array.from({ length: 5 }, (_, i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
        <Skeleton className="h-72" />
      </div>
    );
  }
  if (statistics.isError) return <ErrorState error={statistics.error} onRetry={() => statistics.refetch()} />;

  const { record, form, squadStrength, players, awardLeaders, generatedAt } = statistics.data;

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <SectionTitle>{t('stats.title')}</SectionTitle>
          <p className="-mt-2 text-sm text-muted">{t('stats.subtitle')}</p>
        </div>
        <span className="text-xs text-subtle">{t('stats.generatedAt', { when: formatRelative(generatedAt) })}</span>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1.2fr_1fr_1fr]">
        <Card className="p-5">
          <div className="text-xs font-medium tracking-wide text-muted uppercase">{t('stats.form')}</div>
          <div className="mt-3">
            <FormStrip form={form} />
          </div>
          <div className="mt-4 flex items-center gap-4 text-sm">
            <span>
              <span className="font-display text-2xl font-bold text-primary tabular">{record.wins}</span>{' '}
              <span className="text-muted">{t('stats.wins')}</span>
            </span>
            <span>
              <span className="font-display text-2xl font-bold tabular">{record.draws}</span>{' '}
              <span className="text-muted">{t('stats.draws')}</span>
            </span>
            <span>
              <span className="font-display text-2xl font-bold text-danger tabular">{record.losses}</span>{' '}
              <span className="text-muted">{t('stats.losses')}</span>
            </span>
          </div>
        </Card>
        <StatTile label={t('stats.points')} value={record.points} icon={<Trophy />} hint={`${record.played} ${t('stats.played').toLocaleLowerCase()}`} />
        <StatTile
          label={t('stats.squadStrength')}
          value={formatRating(squadStrength)}
          icon={<Gauge />}
          tone="success"
          hint={`${t('stats.winRate')}: ${formatPercent(record.winRate)}`}
        />
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
        <StatTile label={t('stats.played')} value={record.played} icon={<TrendingUp />} />
        <StatTile label={t('stats.goalsFor')} value={record.goalsFor} icon={<Goal />} />
        <StatTile label={t('stats.goalsAgainst')} value={record.goalsAgainst} icon={<Target />} />
        <StatTile
          label={t('stats.goalDifference')}
          value={record.goalDifference > 0 ? `+${record.goalDifference}` : record.goalDifference}
          tone={record.goalDifference > 0 ? 'success' : record.goalDifference < 0 ? 'danger' : 'default'}
        />
        <StatTile label={t('stats.cleanSheets')} value={record.cleanSheets} icon={<Shield />} />
      </div>

      <div>
        <SectionTitle>{t('stats.awardLeaders')}</SectionTitle>
        {awardLeaders.length ? (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {awardLeaders.map((leader) => (
              <Card key={`${leader.awardType}-${leader.title}`} className="flex items-center gap-3 p-4">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-warning-soft text-warning">
                  {leader.awardType === MatchAwardType.ManOfTheMatch ? <Crown className="size-5" /> : <Award className="size-5" />}
                </span>
                <div className="min-w-0">
                  <div className="truncate text-xs font-medium text-muted uppercase">
                    {leader.awardType === MatchAwardType.Custom ? leader.title : labels.award(leader.awardType)}
                  </div>
                  <div className="truncate font-semibold">{leader.displayName}</div>
                  <div className="text-xs text-subtle">{t('stats.times', { count: leader.count })}</div>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <EmptyState className="py-8" icon={<Award />} title={t('stats.noAwards')} />
        )}
      </div>

      <div>
        <SectionTitle>{t('stats.players')}</SectionTitle>
        <PlayersTable players={players} />
      </div>
    </div>
  );
}
