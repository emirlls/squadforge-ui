import { ChevronDown, Info, Sparkles, Wand2 } from 'lucide-react';
import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Scoreline } from '@/features/matches/components/Scoreline';
import type { MatchSummary, MatchTeam } from '@/features/matches/types';
import { cn } from '@/shared/lib/cn';
import { formatDecimal, formatPercent } from '@/shared/lib/format';
import { Button } from '@/shared/ui/Button';
import { ErrorState, Skeleton } from '@/shared/ui/States';
import { forecastBasis, outcomeShares, teamBarColors } from '../model/forecast';
import { useScoreForecast } from '../queries';
import type { MatchPredictions, ScoreForecast, ScorePredictionInput } from '../types';

interface Segment {
  key: 'home' | 'draw' | 'away';
  label: string;
  percent: number;
  /** The team's own colour, when it reads well; the theme class otherwise. */
  color?: string;
  fill: string;
}

const teamLabel = (team: MatchTeam | null) => team?.shortName || team?.name || '?';

/** Home win / draw / away win as one bar, with each share named below. */
function ProbabilityBar({ segments, label }: { segments: Segment[]; label: string }) {
  const swatch = (segment: Segment) => cn(!segment.color && segment.fill);
  return (
    <div className="mt-4">
      <div className="flex h-2.5 gap-0.5 overflow-hidden rounded-full bg-surface-3" aria-hidden="true">
        {segments
          .filter((segment) => segment.percent > 0)
          .map((segment) => (
            <span
              key={segment.key}
              className={cn('h-full transition-[width] duration-500', swatch(segment))}
              style={{ width: `${segment.percent}%`, backgroundColor: segment.color }}
            />
          ))}
      </div>
      <dl className="mt-2 grid grid-cols-3 gap-2 text-xs" aria-label={label}>
        {segments.map((segment, index) => (
          <div
            key={segment.key}
            className={cn('min-w-0', index === 1 && 'text-center', index === 2 && 'text-right')}
          >
            <dt
              className={cn(
                'flex min-w-0 items-start gap-1.5 text-muted',
                index === 1 && 'justify-center',
                index === 2 && 'justify-end',
              )}
              title={segment.label}
            >
              <span
                className={cn('mt-1 size-2 shrink-0 rounded-full', swatch(segment))}
                style={{ backgroundColor: segment.color }}
                aria-hidden="true"
              />
              {/* Team names can be long and the card is narrow: wrap to two lines rather than cut the outcome off. */}
              <span className="line-clamp-2 leading-tight break-words">{segment.label}</span>
            </dt>
            <dd className="font-display text-lg font-bold tabular">{formatPercent(segment.percent)}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function ForecastView({
  match,
  forecast,
  onUse,
}: {
  match: MatchSummary;
  forecast: ScoreForecast;
  onUse?: (score: ScorePredictionInput) => void;
}) {
  const { t } = useTranslation();
  const shares = outcomeShares(forecast);
  const colors = teamBarColors(match.homeTeam.primaryColor, match.awayTeam?.primaryColor);
  const basis = forecastBasis(forecast);
  const segments: Segment[] = [
    {
      key: 'home',
      label: t('predictions.forecast.win', { team: teamLabel(match.homeTeam) }),
      percent: shares.homeWin,
      color: colors?.home,
      fill: 'bg-primary',
    },
    { key: 'draw', label: t('predictions.forecast.draw'), percent: shares.draw, fill: 'bg-subtle' },
    {
      key: 'away',
      label: t('predictions.forecast.win', { team: teamLabel(match.awayTeam) }),
      percent: shares.awayWin,
      color: colors?.away,
      fill: 'bg-info',
    },
  ];

  return (
    <div className="rounded-xl bg-surface-2 p-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="text-[11px] font-medium tracking-wide text-muted uppercase">
            {t('predictions.forecast.mostLikely')}
          </div>
          <Scoreline home={forecast.homeScore} away={forecast.awayScore} className="text-4xl" />
          <div className="text-xs text-muted tabular">
            {t('predictions.forecast.expectedGoals', {
              home: formatDecimal(forecast.expectedHomeGoals),
              away: formatDecimal(forecast.expectedAwayGoals),
            })}
          </div>
        </div>
        {onUse && (
          <Button
            size="sm"
            variant="secondary"
            onClick={() => onUse({ homeScore: forecast.homeScore, awayScore: forecast.awayScore })}
          >
            <Wand2 /> {t('predictions.forecast.use')}
          </Button>
        )}
      </div>
      <ProbabilityBar segments={segments} label={t('predictions.forecast.probabilities')} />
      <p className="mt-3 flex gap-1.5 text-xs text-subtle">
        <Info className="mt-px size-3.5 shrink-0" />
        {basis.kind === 'typical'
          ? t('predictions.forecast.basisTypical')
          : t('predictions.forecast.basis', {
              home: basis.home,
              away: basis.away,
              headToHead: basis.headToHead,
            })}
      </p>
    </div>
  );
}

/**
 * "Akıllı tahmin": an expander that loads the computer's forecast only once opened. With `onUse` (the caller may
 * still predict) the forecast score can be copied into the steppers; it is not saved by itself.
 */
export function SmartForecast({
  item,
  onUse,
}: {
  item: MatchPredictions;
  onUse?: (score: ScorePredictionInput) => void;
}) {
  const { t } = useTranslation();
  const [expanded, setExpanded] = useState(false);
  const forecast = useScoreForecast(item.teamId, item.match.id, expanded);
  const panelId = useId();

  return (
    <div>
      <button
        type="button"
        aria-expanded={expanded}
        aria-controls={panelId}
        onClick={() => setExpanded((value) => !value)}
        className="group flex w-full items-center gap-3 rounded-xl text-left"
      >
        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-info-soft text-info">
          <Sparkles className="size-4.5" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-semibold group-hover:text-info">
            {t('predictions.forecast.title')}
          </span>
          <span className="block text-xs text-muted">{t('predictions.forecast.text')}</span>
        </span>
        <ChevronDown
          className={cn(
            'size-5 shrink-0 text-subtle transition group-hover:text-info',
            expanded && 'rotate-180',
          )}
        />
      </button>
      <div id={panelId} hidden={!expanded} className="mt-3">
        {expanded &&
          (forecast.isPending ? (
            <Skeleton className="h-44" />
          ) : forecast.isError ? (
            <ErrorState className="py-6" error={forecast.error} onRetry={() => forecast.refetch()} />
          ) : (
            <ForecastView match={item.match} forecast={forecast.data} onUse={onUse} />
          ))}
      </div>
    </div>
  );
}
