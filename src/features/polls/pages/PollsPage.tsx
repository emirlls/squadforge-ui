import { Vote } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Can } from '@/features/auth/components/Can';
import { useTeamContext } from '@/features/teams/context';
import { DEFAULT_PAGE_SIZE } from '@/shared/api/types';
import { PollStatus } from '@/shared/domain/enums';
import { PollPermissions } from '@/shared/domain/permissions';
import { Pagination } from '@/shared/ui/Pagination';
import { Segmented } from '@/shared/ui/Segmented';
import { EmptyState, ErrorState, SectionTitle, Skeleton } from '@/shared/ui/States';
import { CreateSkillPollDialog } from '../components/CreateSkillPollDialog';
import { PollCard } from '../components/PollCard';
import { usePolls } from '../queries';

type Filter = 'open' | 'closed' | 'all';

const statusFor: Record<Filter, PollStatus | undefined> = {
  open: PollStatus.Open,
  closed: PollStatus.Closed,
  all: undefined,
};

export default function PollsPage() {
  const { t } = useTranslation();
  const { team, isHeadCoach } = useTeamContext();
  const [filter, setFilter] = useState<Filter>('open');
  const [page, setPage] = useState(1);
  const polls = usePolls(team.id, {
    status: statusFor[filter],
    skipCount: (page - 1) * DEFAULT_PAGE_SIZE,
    maxResultCount: DEFAULT_PAGE_SIZE,
  });

  return (
    <div>
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <SectionTitle>{t('polls.title')}</SectionTitle>
          <p className="-mt-2 text-sm text-muted">{t('polls.subtitle')}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Segmented
            value={filter}
            onChange={(value) => {
              setFilter(value);
              setPage(1);
            }}
            options={[
              { value: 'open', label: t('polls.open') },
              { value: 'closed', label: t('polls.closed') },
              { value: 'all', label: t('common.all') },
            ]}
          />
          <Can permission={PollPermissions.Create} when={isHeadCoach}>
            <CreateSkillPollDialog team={team} />
          </Can>
        </div>
      </div>

      {polls.isPending ? (
        <div className="space-y-3">
          <Skeleton className="h-20" />
          <Skeleton className="h-20" />
          <Skeleton className="h-20" />
        </div>
      ) : polls.isError ? (
        <ErrorState error={polls.error} onRetry={() => polls.refetch()} />
      ) : polls.data.items.length === 0 ? (
        <EmptyState
          icon={<Vote />}
          title={t('polls.empty')}
          description={isHeadCoach ? t('polls.emptyCoach') : undefined}
          action={
            <Can permission={PollPermissions.Create} when={isHeadCoach && filter !== 'closed'}>
              <CreateSkillPollDialog team={team} />
            </Can>
          }
        />
      ) : (
        <>
          <div className="space-y-3">
            {polls.data.items.map((poll) => (
              <PollCard key={poll.id} poll={poll} />
            ))}
          </div>
          <Pagination page={page} pageSize={DEFAULT_PAGE_SIZE} totalCount={polls.data.totalCount} onPageChange={setPage} />
        </>
      )}
    </div>
  );
}
