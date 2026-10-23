import { Check, RefreshCw } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { OutcomeBadge } from '@/features/matches/components/OutcomeBadge';
import { Scoreline } from '@/features/matches/components/Scoreline';
import type { MatchTeam } from '@/features/matches/types';
import { useTeamContext } from '@/features/teams/context';
import { MatchStatus } from '@/shared/domain/enums';
import { Button } from '@/shared/ui/Button';
import { ScoreStepper } from '@/shared/ui/ScoreStepper';
import { isSavedScore, outcomeFor } from '../model/predictions';
import { useSubmitScorePrediction } from '../queries';
import type { MatchPredictions, ScorePredictionInput } from '../types';
import { CardSection } from './CardSection';
import { PointsPill } from './PointsPill';
import { PredictionLockNote } from './PredictionLockNote';

const TeamStepper = ({
  team,
  value,
  onChange,
}: {
  team: MatchTeam | null;
  value: number;
  onChange: (value: number) => void;
}) => (
  <div className="flex min-w-0 flex-col items-center gap-1.5">
    <span className="max-w-full truncate text-xs font-semibold tracking-wide text-muted uppercase">
      {team?.name}
    </span>
    <ScoreStepper value={value} onChange={onChange} label={team?.name ?? ''} />
  </div>
);

/**
 * The caller's prediction. While they may predict: home and away steppers in match order (scores are always
 * home - away) and a save button that wakes up once the score differs from the saved one. Otherwise the saved
 * prediction, with its points once settled.
 */
export function MyPredictionSection({
  item,
  open,
  editable,
  score,
  onScoreChange,
  onSaved,
}: {
  item: MatchPredictions;
  /** Predictions are still accepted. */
  open: boolean;
  /** Open, and the caller may predict. */
  editable: boolean;
  /** What the steppers show: the caller's draft, or the saved prediction. */
  score: ScorePredictionInput;
  onScoreChange: (score: ScorePredictionInput) => void;
  /** The draft is saved and can be dropped. */
  onSaved: () => void;
}) {
  const { t } = useTranslation();
  const { myMember } = useTeamContext();
  const submit = useSubmitScorePrediction(item.teamId, item.match.id, myMember?.id ?? null);
  const { match, myPrediction: saved } = item;
  const completed = match.status === MatchStatus.Completed;
  const shown = editable ? score : saved;

  return (
    <CardSection
      title={t('predictions.myPrediction')}
      aside={
        completed
          ? saved && <PointsPill result={saved.result} points={saved.points} />
          : shown && <OutcomeBadge outcome={outcomeFor(item.side, shown)} />
      }
    >
      {editable ? (
        <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-end gap-2">
          <TeamStepper
            team={match.homeTeam}
            value={score.homeScore}
            onChange={(homeScore) => onScoreChange({ ...score, homeScore })}
          />
          <span className="pb-2 font-display text-2xl font-bold text-subtle" aria-hidden="true">
            -
          </span>
          <TeamStepper
            team={match.awayTeam}
            value={score.awayScore}
            onChange={(awayScore) => onScoreChange({ ...score, awayScore })}
          />
        </div>
      ) : saved ? (
        <Scoreline home={saved.homeScore} away={saved.awayScore} className="text-3xl" />
      ) : (
        <p className="text-sm text-muted">{t('predictions.notPredicted')}</p>
      )}

      {!completed && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <PredictionLockNote open={open} kickoffAt={match.kickoffAt} />
          {editable && (
            <Button
              size="sm"
              className="ml-auto"
              disabled={isSavedScore(score, saved)}
              loading={submit.isPending}
              onClick={() => submit.mutate(score, { onSuccess: onSaved })}
            >
              {saved ? <RefreshCw /> : <Check />}
              {saved ? t('predictions.update') : t('common.save')}
            </Button>
          )}
        </div>
      )}
    </CardSection>
  );
}
