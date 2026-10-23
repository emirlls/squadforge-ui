import { useState } from 'react';
import { Link } from 'react-router';
import { usePermissions } from '@/features/auth/queries';
import { MatchFixture, MatchMeta } from '@/features/matches/components/MatchCard';
import { paths } from '@/shared/config/paths';
import { MatchStatus } from '@/shared/domain/enums';
import { ScorePredictionPermissions } from '@/shared/domain/permissions';
import { useNow } from '@/shared/hooks/useNow';
import { isAcceptingPredictions, scoreOf } from '../model/predictions';
import type { MatchPredictions, ScorePredictionInput } from '../types';
import { CardSection } from './CardSection';
import { MyPredictionSection } from './MyPredictionSection';
import { SmartForecast } from './SmartForecast';
import { TeamPredictionsSection } from './TeamPredictionsSection';

/**
 * One match on the predictions screen: the fixture (opens the match, the user's side marked), the caller's
 * prediction, the smart forecast until the match is finished, and the team's predictions.
 */
export function PredictionMatchCard({ item }: { item: MatchPredictions }) {
  const { has } = usePermissions();
  const now = useNow();
  // The caller's unsaved score; null shows the saved prediction (and follows it when it changes elsewhere).
  const [draft, setDraft] = useState<ScorePredictionInput | null>(null);
  const open = isAcceptingPredictions(item, now);
  const editable = open && has(ScorePredictionPermissions.Predict);

  return (
    <article className="overflow-hidden rounded-2xl border border-border bg-surface shadow-card">
      <Link
        to={paths.match(item.teamId, item.match.id)}
        className="block p-4 transition hover:bg-surface-2/60"
      >
        <MatchMeta match={item.match} className="mb-4" />
        <MatchFixture match={item.match} layout="stacked" myTeamId={item.teamId} />
      </Link>
      <MyPredictionSection
        item={item}
        open={open}
        editable={editable}
        score={draft ?? scoreOf(item.myPrediction)}
        onScoreChange={setDraft}
        onSaved={() => setDraft(null)}
      />
      {item.match.status !== MatchStatus.Completed && (
        <CardSection>
          <SmartForecast item={item} onUse={editable ? setDraft : undefined} />
        </CardSection>
      )}
      <TeamPredictionsSection item={item} />
    </article>
  );
}
