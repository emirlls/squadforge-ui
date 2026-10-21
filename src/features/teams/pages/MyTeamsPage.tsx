import { Shirt } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Can } from '@/features/auth/components/Can';
import { TeamPermissions } from '@/shared/domain/permissions';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { EmptyState, ErrorState, PageHeader, Skeleton } from '@/shared/ui/States';
import { CreateTeamDialog } from '../components/CreateTeamDialog';
import { TeamCard } from '../components/TeamCard';
import { useMyTeams } from '../queries';

export default function MyTeamsPage() {
  const { t } = useTranslation();
  useDocumentTitle(t('teams.title'));
  const teams = useMyTeams();

  return (
    <div>
      <PageHeader
        title={t('teams.title')}
        description={t('teams.subtitle')}
        actions={
          <Can permission={TeamPermissions.Create}>
            <CreateTeamDialog />
          </Can>
        }
      />

      {teams.isPending ? (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }, (_, i) => (
            <Skeleton key={i} className="h-52" />
          ))}
        </div>
      ) : teams.isError ? (
        <ErrorState error={teams.error} onRetry={() => teams.refetch()} />
      ) : teams.data.length === 0 ? (
        <EmptyState
          icon={<Shirt />}
          title={t('teams.emptyTitle')}
          description={t('teams.emptyText')}
          action={
            <Can permission={TeamPermissions.Create}>
              <CreateTeamDialog />
            </Can>
          }
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {teams.data.map((team) => (
            <TeamCard key={team.id} team={team} />
          ))}
        </div>
      )}
    </div>
  );
}
