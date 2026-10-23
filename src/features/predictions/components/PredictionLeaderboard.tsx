import { Info, Trophy } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { SquadMemberAvatar } from '@/features/teams/components/SquadMemberAvatar';
import { useTeamContext } from '@/features/teams/context';
import { cn } from '@/shared/lib/cn';
import { Badge } from '@/shared/ui/Badge';
import { Card, CardHeader } from '@/shared/ui/Card';
import { EmptyState, ErrorState, Skeleton } from '@/shared/ui/States';
import { CORRECT_OUTCOME_POINTS, EXACT_SCORE_POINTS, medalOf, type Medal } from '../model/predictions';
import { usePredictionLeaderboard } from '../queries';
import type { PredictionStanding } from '../types';

const medalStyles: Record<Medal, string> = {
  gold: 'bg-amber-400 text-amber-950',
  silver: 'bg-slate-300 text-slate-900',
  bronze: 'bg-orange-300 text-orange-950',
};

function StandingRow({ standing, mine }: { standing: PredictionStanding; mine: boolean }) {
  const { t } = useTranslation();
  const medal = medalOf(standing.rank);

  return (
    <li
      className={cn('flex items-center gap-3 px-4 py-2.5', mine && 'bg-primary-soft')}
      aria-current={mine || undefined}
    >
      <span
        className={cn(
          'grid size-7 shrink-0 place-items-center rounded-lg font-display text-sm font-bold tabular',
          medal ? medalStyles[medal] : 'bg-surface-3 text-muted',
        )}
      >
        {standing.rank}
      </span>
      <SquadMemberAvatar
        teamMemberId={standing.teamMemberId}
        name={standing.displayName}
        shirtNumber={standing.shirtNumber}
      />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="truncate text-sm font-medium">{standing.displayName}</span>
          {mine && <Badge tone="outline">{t('common.you')}</Badge>}
        </div>
        <div className="truncate text-[11px] text-muted tabular">
          {t('predictions.standings.stats', {
            exact: standing.exactScores,
            outcome: standing.correctOutcomes,
            total: standing.predictions,
          })}
        </div>
      </div>
      <div className="shrink-0 text-right leading-none">
        <span className="font-display text-2xl font-extrabold tabular">{standing.points}</span>
        <span className="block text-[10px] font-medium text-subtle uppercase">
          {t('predictions.standings.points')}
        </span>
      </div>
    </li>
  );
}

/** "Puan tablosu": the team's members by prediction points, the podium in medal colours and the caller marked. */
export function PredictionLeaderboard() {
  const { t } = useTranslation();
  const { team, myMember } = useTeamContext();
  const standings = usePredictionLeaderboard(team.id);

  return (
    <Card className="overflow-hidden">
      <CardHeader icon={<Trophy />} title={t('predictions.leaderboard')} className="pb-4" />
      {standings.isPending ? (
        <div className="space-y-2 px-5 pb-5">
          <Skeleton className="h-11" />
          <Skeleton className="h-11" />
          <Skeleton className="h-11" />
        </div>
      ) : standings.isError ? (
        <ErrorState className="mx-5 mb-5 py-6" error={standings.error} onRetry={() => standings.refetch()} />
      ) : standings.data.length === 0 ? (
        <EmptyState
          className="mx-5 mb-5 py-8"
          icon={<Trophy />}
          title={t('predictions.standings.empty')}
          description={t('predictions.standings.emptyText')}
        />
      ) : (
        <ol className="divide-y divide-border border-t border-border">
          {standings.data.map((standing) => (
            <StandingRow
              key={standing.teamMemberId}
              standing={standing}
              mine={standing.teamMemberId === myMember?.id}
            />
          ))}
        </ol>
      )}
      <p className="flex items-center gap-2 border-t border-border bg-surface-2/60 px-5 py-3 text-xs text-muted">
        <Info className="size-3.5 shrink-0" />
        {t('predictions.standings.rule', { exact: EXACT_SCORE_POINTS, outcome: CORRECT_OUTCOME_POINTS })}
      </p>
    </Card>
  );
}
