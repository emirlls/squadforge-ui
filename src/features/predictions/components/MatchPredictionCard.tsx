import { ChevronRight, Target } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { usePermissions } from '@/features/auth/queries';
import { OutcomeBadge } from '@/features/matches/components/OutcomeBadge';
import { Scoreline } from '@/features/matches/components/Scoreline';
import type { Match } from '@/features/matches/types';
import { useTeamContext } from '@/features/teams/context';
import { paths } from '@/shared/config/paths';
import { MatchStatus } from '@/shared/domain/enums';
import { ScorePredictionPermissions } from '@/shared/domain/permissions';
import { useNow } from '@/shared/hooks/useNow';
import { ButtonLink } from '@/shared/ui/Button';
import { Card, CardContent, CardHeader } from '@/shared/ui/Card';
import { isAcceptingPredictions, outcomeFor, teammatePredictionCount } from '../model/predictions';
import { useMatchPredictions } from '../queries';
import { PointsPill } from './PointsPill';
import { PredictionLockNote } from './PredictionLockNote';

/**
 * Match page: the caller's score prediction for the match (or a way to make one while it is open), how many
 * teammates predicted, and the way to the predictions screen. Nothing while it loads or when it cannot be read.
 */
export function MatchPredictionCard({ match }: { match: Match }) {
  const { t } = useTranslation();
  const { team, myMember } = useTeamContext();
  const { has } = usePermissions();
  const now = useNow();
  const predictions = useMatchPredictions(team.id, match.id);
  if (!predictions.data) return null;

  const item = predictions.data;
  const mine = item.myPrediction;
  const open = isAcceptingPredictions(item, now);
  const completed = item.match.status === MatchStatus.Completed;
  const teammates = teammatePredictionCount(item, myMember?.id ?? null);
  const predictionsPage = paths.teamPredictions(team.id);

  return (
    <Card>
      <CardHeader
        icon={<Target />}
        title={t('predictions.matchCard.title')}
        description={
          teammates
            ? t('predictions.matchCard.teammates', { count: teammates })
            : t('predictions.matchCard.nobody')
        }
        actions={
          <ButtonLink to={predictionsPage} variant="ghost" size="sm" className="-mr-2">
            {t('predictions.matchCard.all')} <ChevronRight />
          </ButtonLink>
        }
      />
      <CardContent className="flex flex-wrap items-center justify-between gap-3">
        {mine ? (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
            <span className="text-sm text-muted">{t('predictions.myPrediction')}</span>
            <Scoreline home={mine.homeScore} away={mine.awayScore} className="text-2xl" />
            {completed ? (
              <PointsPill result={mine.result} points={mine.points} />
            ) : (
              <OutcomeBadge outcome={outcomeFor(item.side, mine)} />
            )}
          </div>
        ) : open && has(ScorePredictionPermissions.Predict) ? (
          <ButtonLink to={predictionsPage} size="sm">
            <Target /> {t('predictions.matchCard.predict')}
          </ButtonLink>
        ) : (
          <p className="text-sm text-muted">{t('predictions.notPredicted')}</p>
        )}
        {!completed && <PredictionLockNote open={open} kickoffAt={item.match.kickoffAt} />}
      </CardContent>
    </Card>
  );
}
