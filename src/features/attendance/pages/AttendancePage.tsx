import { CalendarCheck } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Can } from '@/features/auth/components/Can';
import { useTeamContext } from '@/features/teams/context';
import { DEFAULT_PAGE_SIZE } from '@/shared/api/types';
import { AttendancePollPermissions } from '@/shared/domain/permissions';
import { Pagination } from '@/shared/ui/Pagination';
import { Segmented } from '@/shared/ui/Segmented';
import { EmptyState, ErrorState, SectionTitle, Skeleton } from '@/shared/ui/States';
import { AttendancePollCard } from '../components/AttendancePollCard';
import { CreateAttendancePollDialog } from '../components/CreateAttendancePollDialog';
import { useAttendancePolls } from '../queries';

type Filter = 'upcoming' | 'past';

export default function AttendancePage() {
  const { t } = useTranslation();
  const { team, isHeadCoach } = useTeamContext();
  const [filter, setFilter] = useState<Filter>('upcoming');
  const [page, setPage] = useState(1);
  const polls = useAttendancePolls(team.id, {
    upcoming: filter === 'upcoming',
    skipCount: (page - 1) * DEFAULT_PAGE_SIZE,
    maxResultCount: DEFAULT_PAGE_SIZE,
  });

  const createButton = (
    <Can permission={AttendancePollPermissions.Create} when={isHeadCoach}>
      <CreateAttendancePollDialog team={team} />
    </Can>
  );

  return (
    <div>
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <SectionTitle>{t('attendance.title')}</SectionTitle>
          <p className="-mt-2 text-sm text-muted">{t('attendance.subtitle')}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Segmented
            value={filter}
            onChange={(value) => {
              setFilter(value);
              setPage(1);
            }}
            options={[
              { value: 'upcoming', label: t('attendance.upcoming') },
              { value: 'past', label: t('attendance.past') },
            ]}
          />
          {createButton}
        </div>
      </div>

      {polls.isPending ? (
        <div className="grid gap-3 lg:grid-cols-2">
          <Skeleton className="h-40" />
          <Skeleton className="h-40" />
        </div>
      ) : polls.isError ? (
        <ErrorState error={polls.error} onRetry={() => polls.refetch()} />
      ) : polls.data.items.length === 0 ? (
        filter === 'upcoming' ? (
          <EmptyState
            icon={<CalendarCheck />}
            title={t('attendance.empty')}
            description={isHeadCoach ? t('attendance.emptyCoach') : undefined}
            action={createButton}
          />
        ) : (
          <EmptyState icon={<CalendarCheck />} title={t('attendance.emptyPast')} />
        )
      ) : (
        <>
          <div className="grid gap-3 lg:grid-cols-2">
            {polls.data.items.map((poll) => (
              <AttendancePollCard key={poll.id} poll={poll} />
            ))}
          </div>
          <Pagination
            page={page}
            pageSize={DEFAULT_PAGE_SIZE}
            totalCount={polls.data.totalCount}
            onPageChange={setPage}
          />
        </>
      )}
    </div>
  );
}
