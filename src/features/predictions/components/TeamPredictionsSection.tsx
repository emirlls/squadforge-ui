import { ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Scoreline } from '@/features/matches/components/Scoreline';
import { SquadMemberAvatar } from '@/features/teams/components/SquadMemberAvatar';
import { useTeamContext } from '@/features/teams/context';
import { PredictionResult } from '@/shared/domain/enums';
import { cn } from '@/shared/lib/cn';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import type { MatchPredictions } from '../types';
import { CardSection } from './CardSection';
import { PointsPill } from './PointsPill';

/** Rows shown before "show all". */
const VISIBLE_ROWS = 5;

/** Every teammate's prediction in the server's order (points first); exact hits are highlighted once settled. */
export function TeamPredictionsSection({ item }: { item: MatchPredictions }) {
  const { t } = useTranslation();
  const { myMember } = useTeamContext();
  const [expanded, setExpanded] = useState(false);
  const { predictions } = item;
  const rows = expanded ? predictions : predictions.slice(0, VISIBLE_ROWS);

  return (
    <CardSection
      title={t('predictions.teamPredictions')}
      aside={<span className="text-xs text-muted tabular">{predictions.length}</span>}
    >
      {predictions.length === 0 ? (
        <p className="text-sm text-muted">{t('predictions.noPredictions')}</p>
      ) : (
        <ul className="-mx-2 space-y-0.5">
          {rows.map((prediction) => {
            const exact = prediction.result === PredictionResult.ExactScore;
            const mine = prediction.teamMemberId === myMember?.id;
            return (
              <li
                key={prediction.teamMemberId}
                className={cn(
                  'flex items-center gap-3 rounded-lg px-2 py-1.5',
                  exact ? 'bg-primary-soft' : mine && 'bg-surface-2',
                )}
              >
                <SquadMemberAvatar
                  teamMemberId={prediction.teamMemberId}
                  name={prediction.displayName}
                  shirtNumber={prediction.shirtNumber}
                />
                <div className="flex min-w-0 flex-1 items-center gap-2">
                  <span className="truncate text-sm font-medium">{prediction.displayName}</span>
                  {mine && <Badge tone="outline">{t('common.you')}</Badge>}
                </div>
                <Scoreline
                  home={prediction.homeScore}
                  away={prediction.awayScore}
                  className={cn('text-lg', exact && 'text-primary')}
                />
                <PointsPill result={prediction.result} points={prediction.points} />
              </li>
            );
          })}
        </ul>
      )}
      {predictions.length > VISIBLE_ROWS && (
        <Button
          variant="ghost"
          size="sm"
          className="mt-2 w-full"
          aria-expanded={expanded}
          onClick={() => setExpanded((value) => !value)}
        >
          {expanded ? t('common.showLess') : `${t('common.viewAll')} (${predictions.length})`}
          <ChevronDown className={cn('transition', expanded && 'rotate-180')} />
        </Button>
      )}
    </CardSection>
  );
}
