import { Target } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useTeamContext } from '@/features/teams/context';
import { DEFAULT_PAGE_SIZE } from '@/shared/api/types';
import { cn } from '@/shared/lib/cn';
import { Pagination } from '@/shared/ui/Pagination';
import { Segmented } from '@/shared/ui/Segmented';
import { EmptyState, ErrorState, SectionTitle, Skeleton } from '@/shared/ui/States';
import { PredictionLeaderboard } from '../components/PredictionLeaderboard';
import { PredictionMatchCard } from '../components/PredictionMatchCard';
import { useMatchPredictionsList } from '../queries';

type Filter = 'upcoming' | 'finished';
type View = Filter | 'leaderboard';

/**
 * "Tahminler": the team's upcoming or settled matches with everyone's predictions, and the leaderboard. The
 * leaderboard is a side column on large screens and its own segment on smaller ones.
 */
export default function PredictionsPage() {
  const { t } = useTranslation();
  const { team } = useTeamContext();
  const [filter, setFilter] = useState<Filter>('upcoming');
  const [leaderboardShown, setLeaderboardShown] = useState(false);
  const [page, setPage] = useState(1);
  const matches = useMatchPredictionsList(team.id, {
    finished: filter === 'finished',
    skipCount: (page - 1) * DEFAULT_PAGE_SIZE,
    maxResultCount: DEFAULT_PAGE_SIZE,
  });

  const show = (view: View) => {
    setLeaderboardShown(view === 'leaderboard');
    if (view !== 'leaderboard' && view !== filter) {
      setFilter(view);
      setPage(1);
    }
  };

  const filterOptions: { value: View; label: string }[] = [
    { value: 'upcoming', label: t('predictions.upcoming') },
    { value: 'finished', label: t('predictions.finished') },
  ];

  return (
    <div>
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <SectionTitle>{t('predictions.title')}</SectionTitle>
          <p className="-mt-2 text-sm text-muted">{t('predictions.subtitle')}</p>
        </div>
        <Segmented
          className="self-start sm:self-auto lg:hidden"
          ariaLabel={t('predictions.views')}
          value={leaderboardShown ? 'leaderboard' : filter}
          onChange={show}
          options={[...filterOptions, { value: 'leaderboard', label: t('predictions.leaderboard') }]}
        />
        <Segmented
          className="hidden lg:inline-flex"
          ariaLabel={t('predictions.views')}
          value={filter}
          onChange={show}
          options={filterOptions}
        />
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className={cn(leaderboardShown && 'hidden lg:block')}>
          {matches.isPending ? (
            <div className="space-y-4">
              <Skeleton className="h-80" />
              <Skeleton className="h-80" />
            </div>
          ) : matches.isError ? (
            <ErrorState error={matches.error} onRetry={() => matches.refetch()} />
          ) : matches.data.items.length === 0 ? (
            <EmptyState
              icon={<Target />}
              title={t(filter === 'upcoming' ? 'predictions.emptyUpcoming' : 'predictions.emptyFinished')}
              description={t(
                filter === 'upcoming' ? 'predictions.emptyUpcomingText' : 'predictions.emptyFinishedText',
              )}
            />
          ) : (
            <>
              <div className="space-y-4">
                {matches.data.items.map((item) => (
                  <PredictionMatchCard key={item.match.id} item={item} />
                ))}
              </div>
              <Pagination
                page={page}
                pageSize={DEFAULT_PAGE_SIZE}
                totalCount={matches.data.totalCount}
                onPageChange={setPage}
              />
            </>
          )}
        </div>
        <aside
          aria-label={t('predictions.leaderboard')}
          className={cn('lg:sticky lg:top-6', !leaderboardShown && 'hidden lg:block')}
        >
          <PredictionLeaderboard />
        </aside>
      </div>
    </div>
  );
}
