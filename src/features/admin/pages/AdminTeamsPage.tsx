import { Search, ShieldCheck } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { TeamCrest } from '@/features/teams/components/TeamCrest';
import { useAdminTeams } from '@/features/teams/queries';
import { DEFAULT_PAGE_SIZE } from '@/shared/api/types';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { Badge } from '@/shared/ui/Badge';
import { Card } from '@/shared/ui/Card';
import { Input } from '@/shared/ui/Form';
import { Pagination } from '@/shared/ui/Pagination';
import { EmptyState, ErrorState, PageHeader, Skeleton } from '@/shared/ui/States';

/** Platform administration (SquadForge.Teams.ViewAll): every team, searchable and paged. */
export default function AdminTeamsPage() {
  const { t } = useTranslation();
  useDocumentTitle(t('admin.teamsTitle'));
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('');
  const [page, setPage] = useState(1);

  useEffect(() => {
    const id = setTimeout(() => {
      setFilter(search.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(id);
  }, [search]);

  const teams = useAdminTeams({
    filter: filter || undefined,
    skipCount: (page - 1) * DEFAULT_PAGE_SIZE,
    maxResultCount: DEFAULT_PAGE_SIZE,
  });

  return (
    <div>
      <PageHeader
        eyebrow={
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="size-3.5" /> {t('nav.administration')}
          </span>
        }
        title={t('admin.teamsTitle')}
        description={t('admin.teamsSubtitle')}
      />

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-subtle" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t('admin.filter')} className="pl-9" />
        </div>
        {teams.data && <span className="text-sm text-muted">{t('admin.total', { count: teams.data.totalCount })}</span>}
      </div>

      {teams.isPending ? (
        <Skeleton className="h-96" />
      ) : teams.isError ? (
        <ErrorState error={teams.error} onRetry={() => teams.refetch()} />
      ) : teams.data.items.length === 0 ? (
        <EmptyState icon={<Search />} title={t('admin.empty')} />
      ) : (
        <>
          <Card className="overflow-hidden">
            <div className="scrollbar-thin overflow-x-auto">
              <table className="w-full min-w-[36rem] text-sm">
                <thead>
                  <tr className="border-b border-border bg-surface-2/60 text-xs text-muted uppercase">
                    <th className="px-4 py-3 text-left font-semibold">{t('admin.team')}</th>
                    <th className="px-4 py-3 text-right font-semibold">{t('admin.members')}</th>
                    <th className="px-4 py-3 text-left font-semibold">{t('admin.headCoachId')}</th>
                  </tr>
                </thead>
                <tbody className={teams.isPlaceholderData ? 'opacity-60' : undefined}>
                  {teams.data.items.map((team) => (
                    <tr key={team.id} className="border-b border-border last:border-0 hover:bg-surface-2/60">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <TeamCrest team={team} size="sm" />
                          <span className="font-medium">{team.name}</span>
                          {team.shortName && <Badge tone="outline">{team.shortName}</Badge>}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right tabular">{team.memberCount}</td>
                      <td className="px-4 py-3 font-mono text-xs text-muted">{team.headCoachUserId}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
          <Pagination page={page} pageSize={DEFAULT_PAGE_SIZE} totalCount={teams.data.totalCount} onPageChange={setPage} />
        </>
      )}
    </div>
  );
}
