import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useLabels } from '@/features/lookups/queries';
import { TeamCrest } from '@/features/teams/components/TeamCrest';
import { Card } from '@/shared/ui/Card';
import type { MatchParticipant, MatchTeam } from '../types';

function SheetList({ title, players }: { title: string; players: MatchParticipant[] }) {
  const labels = useLabels();
  if (!players.length) return null;
  return (
    <div>
      <div className="mb-1.5 text-xs font-semibold tracking-wide text-muted uppercase">{title}</div>
      <ul className="space-y-1">
        {players.map((player) => (
          <li key={player.teamMemberId} className="flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm hover:bg-surface-2">
            <span className="w-6 text-right font-display font-bold text-muted tabular">{player.shirtNumber ?? '–'}</span>
            <span className="min-w-0 flex-1 truncate font-medium">{player.displayName}</span>
            {player.isCaptain && (
              <span className="grid size-5 place-items-center rounded-full bg-amber-400 text-[10px] font-black text-amber-950">C</span>
            )}
            {player.position && (
              <span className="rounded bg-surface-3 px-1.5 font-display text-xs font-bold tracking-wide text-muted">
                {labels.positionCode(player.position)}
              </span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function TeamSheetColumn({
  team,
  sheet,
  action,
}: {
  team: MatchTeam | null;
  sheet: MatchParticipant[];
  action?: ReactNode;
}) {
  const { t } = useTranslation();
  const starters = sheet.filter((p) => p.isStarter);
  const substitutes = sheet.filter((p) => !p.isStarter);

  return (
    <Card className="p-4">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          {team && <TeamCrest team={team} size="sm" />}
          <span className="truncate font-display text-lg font-bold tracking-wide uppercase">
            {team?.name ?? t('matches.awaitingOpponent')}
          </span>
        </div>
        {action}
      </div>
      {sheet.length ? (
        <div className="space-y-3">
          <SheetList title={t('matches.starters')} players={starters} />
          <SheetList title={t('matches.substitutes')} players={substitutes} />
        </div>
      ) : (
        <p className="rounded-xl border border-dashed border-border-strong px-3 py-5 text-center text-sm text-muted">
          {t('matches.teamSheetEmpty')}
        </p>
      )}
    </Card>
  );
}
