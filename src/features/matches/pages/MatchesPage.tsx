import { Swords } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Can } from '@/features/auth/components/Can';
import { useTeamContext } from '@/features/teams/context';
import { DEFAULT_PAGE_SIZE } from '@/shared/api/types';
import { MatchStatus } from '@/shared/domain/enums';
import { MatchPermissions } from '@/shared/domain/permissions';
import { Pagination } from '@/shared/ui/Pagination';
import { Segmented } from '@/shared/ui/Segmented';
import { EmptyState, ErrorState, SectionTitle, Skeleton } from '@/shared/ui/States';
import { CreateMatchDialog } from '../components/CreateMatchDialog';
import { MatchCard } from '../components/MatchCard';
import { useMatches } from '../queries';
import { isUpcoming } from '../utils';

type Filter = 'upcoming' | 'played' | 'all';

export default function MatchesPage() {
  const { t } = useTranslation();
  const { team, isHeadCoach } = useTeamContext();
  const [filter, setFilter] = useState<Filter>('upcoming');
  const [page, setPage] = useState(1);

  // The API filters by a single status; "upcoming" spans three, so it is filtered here.
  const matches = useMatches({
    teamId: team.id,
    status: filter === 'played' ? MatchStatus.Completed : undefined,
    skipCount: filter === 'upcoming' ? 0 : (page - 1) * DEFAULT_PAGE_SIZE,
    maxResultCount: filter === 'upcoming' ? 100 : DEFAULT_PAGE_SIZE,
  });

  const items =
    filter === 'upcoming'
      ? (matches.data?.items.filter((m) => isUpcoming(m.status)) ?? [])
      : (matches.data?.items ?? []);

  return (
    <div>
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <SectionTitle>{t('matches.title')}</SectionTitle>
          <p className="-mt-2 text-sm text-muted">{t('matches.subtitle')}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Segmented
            value={filter}
            onChange={(value) => {
              setFilter(value);
              setPage(1);
            }}
            options={[
              { value: 'upcoming', label: t('matches.upcoming') },
              { value: 'played', label: t('matches.played') },
              { value: 'all', label: t('common.all') },
            ]}
          />
          <Can permission={MatchPermissions.Create} when={isHeadCoach}>
            <CreateMatchDialog teamId={team.id} cityCode={team.cityCode} />
          </Can>
        </div>
      </div>

      {matches.isPending ? (
        <div className="space-y-3">
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
        </div>
      ) : matches.isError ? (
        <ErrorState error={matches.error} onRetry={() => matches.refetch()} />
      ) : items.length === 0 ? (
        <EmptyState
          icon={<Swords />}
          title={t('matches.empty')}
          description={isHeadCoach ? t('matches.emptyCoach') : undefined}
          action={
            <Can permission={MatchPermissions.Create} when={isHeadCoach}>
              <CreateMatchDialog teamId={team.id} cityCode={team.cityCode} />
            </Can>
          }
        />
      ) : (
        <>
          <div className="grid gap-3 lg:grid-cols-2">
            {items.map((match) => (
              <MatchCard key={match.id} match={match} teamId={team.id} />
            ))}
          </div>
          {filter !== 'upcoming' && (
            <Pagination
              page={page}
              pageSize={DEFAULT_PAGE_SIZE}
              totalCount={matches.data.totalCount}
              onPageChange={setPage}
            />
          )}
        </>
      )}
    </div>
  );
}
