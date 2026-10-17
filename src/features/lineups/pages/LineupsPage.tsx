import { CheckCircle2, CircleDashed, LayoutGrid, MoreVertical, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { Can } from '@/features/auth/components/Can';
import { usePermission } from '@/features/auth/queries';
import { useFormations, useLabels } from '@/features/lookups/queries';
import { useTeamContext } from '@/features/teams/context';
import { paths } from '@/shared/config/paths';
import { LineupPermissions } from '@/shared/domain/permissions';
import { formatRelative } from '@/shared/lib/datetime';
import { Badge } from '@/shared/ui/Badge';
import { useConfirm } from '@/shared/ui/ConfirmDialog';
import { Menu, MenuContent, MenuItem, MenuTrigger } from '@/shared/ui/Menu';
import { EmptyState, ErrorState, SectionTitle, Skeleton } from '@/shared/ui/States';
import { CreateLineupDialog } from '../components/CreateLineupDialog';
import { FormationPreview } from '../components/FormationPreview';
import { useDeleteLineup, useLineups } from '../queries';
import type { LineupSummary } from '../types';

function LineupCard({ lineup, canDelete, onDelete }: { lineup: LineupSummary; canDelete: boolean; onDelete: () => void }) {
  const { t } = useTranslation();
  const labels = useLabels();
  const formations = useFormations(lineup.format);
  const formation = formations.data?.find((f) => f.code === lineup.formationCode);
  const { team } = useTeamContext();

  return (
    <div className="group relative overflow-hidden rounded-2xl border border-border bg-surface shadow-card transition hover:-translate-y-0.5 hover:shadow-pop">
      <Link to={paths.lineup(team.id, lineup.id)} className="flex gap-4 p-4">
        <div className="w-24 shrink-0">
          {formation ? <FormationPreview slots={formation.slots} /> : <Skeleton className="aspect-[68/100]" />}
        </div>
        <div className="min-w-0 flex-1 py-1">
          <h3 className="truncate font-display text-xl font-bold tracking-wide uppercase">{lineup.name}</h3>
          <div className="mt-1 font-display text-3xl font-extrabold text-primary">{formation?.shape ?? lineup.formationCode}</div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            <Badge tone="outline">{labels.format(lineup.format)}</Badge>
            {lineup.isComplete ? (
              <Badge tone="success">
                <CheckCircle2 /> {t('lineups.complete')}
              </Badge>
            ) : (
              <Badge tone="warning">
                <CircleDashed /> {t('lineups.incomplete')}
              </Badge>
            )}
          </div>
          <p className="mt-2 text-xs text-muted">
            {t('lineups.updatedAt', { when: formatRelative(lineup.lastModificationTime ?? lineup.creationTime) })}
          </p>
        </div>
      </Link>
      {canDelete && (
        <div className="absolute top-3 right-3">
          <Menu>
            <MenuTrigger
              className="grid size-8 place-items-center rounded-lg text-subtle hover:bg-surface-2 hover:text-foreground"
              aria-label={t('common.delete')}
            >
              <MoreVertical className="size-4" />
            </MenuTrigger>
            <MenuContent>
              <MenuItem tone="danger" icon={<Trash2 />} onSelect={onDelete}>
                {t('common.delete')}
              </MenuItem>
            </MenuContent>
          </Menu>
        </div>
      )}
    </div>
  );
}

export default function LineupsPage() {
  const { t } = useTranslation();
  const { team, isHeadCoach } = useTeamContext();
  const lineups = useLineups(team.id);
  const remove = useDeleteLineup(team.id);
  const confirm = useConfirm();
  const canDelete = usePermission(LineupPermissions.Delete) && isHeadCoach;

  const handleDelete = async (lineup: LineupSummary) => {
    if (
      await confirm({
        title: t('lineups.deleteTitle', { name: lineup.name }),
        description: t('lineups.deleteText'),
        confirmLabel: t('common.delete'),
        tone: 'danger',
      })
    ) {
      remove.mutate(lineup.id);
    }
  };

  return (
    <div>
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <SectionTitle>{t('lineups.title')}</SectionTitle>
          <p className="-mt-2 text-sm text-muted">{t('lineups.subtitle')}</p>
        </div>
        <Can permission={LineupPermissions.Create} when={isHeadCoach}>
          <CreateLineupDialog teamId={team.id} />
        </Can>
      </div>

      {lineups.isPending ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <Skeleton className="h-44" />
          <Skeleton className="h-44" />
        </div>
      ) : lineups.isError ? (
        <ErrorState error={lineups.error} onRetry={() => lineups.refetch()} />
      ) : lineups.data.length === 0 ? (
        <EmptyState
          icon={<LayoutGrid />}
          title={t('lineups.empty')}
          description={isHeadCoach ? t('lineups.emptyCoach') : undefined}
          action={
            <Can permission={LineupPermissions.Create} when={isHeadCoach}>
              <CreateLineupDialog teamId={team.id} />
            </Can>
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {lineups.data.map((lineup) => (
            <LineupCard key={lineup.id} lineup={lineup} canDelete={canDelete} onDelete={() => handleDelete(lineup)} />
          ))}
        </div>
      )}
    </div>
  );
}
