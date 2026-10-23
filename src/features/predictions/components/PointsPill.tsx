import { useTranslation } from 'react-i18next';
import type { PredictionResult } from '@/shared/domain/enums';
import { Badge, type BadgeTone } from '@/shared/ui/Badge';
import { pointsKindOf, type PointsKind } from '../model/predictions';

const pills: Record<
  PointsKind,
  { tone: BadgeTone; label?: 'predictions.pointsExact' | 'predictions.pointsOutcome' }
> = {
  exact: { tone: 'success', label: 'predictions.pointsExact' },
  outcome: { tone: 'info', label: 'predictions.pointsOutcome' },
  missed: { tone: 'neutral' },
};

/** What a settled prediction earned: +3 Skor in green, +1 Sonuç in blue, 0 in grey. Nothing until it is settled. */
export function PointsPill({ result, points }: { result: PredictionResult | null; points: number | null }) {
  const { t } = useTranslation();
  if (result == null) return null;

  const { tone, label } = pills[pointsKindOf(result)];
  const earned = points ?? 0;
  return (
    <Badge
      tone={tone}
      title={t(`enums.predictionResult.${result}`)}
      className="shrink-0 font-semibold tabular"
    >
      {earned > 0 ? `+${earned}` : earned}
      {label && <span>{t(label)}</span>}
    </Badge>
  );
}
