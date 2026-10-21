import { cn } from '@/shared/lib/cn';

const scoreColor = (score: number) => {
  if (score >= 9) return 'bg-emerald-500 text-white border-emerald-500';
  if (score >= 7) return 'bg-lime-500 text-lime-950 border-lime-500';
  if (score >= 5) return 'bg-amber-400 text-amber-950 border-amber-400';
  if (score >= 3) return 'bg-orange-500 text-white border-orange-500';
  return 'bg-red-500 text-white border-red-500';
};

/** 1-10 score as a row of pills; clicking the selected score clears it. */
export const ScorePicker = ({
  value,
  onChange,
  min = 1,
  max = 10,
  disabled,
  label,
}: {
  value: number | null;
  onChange: (value: number | null) => void;
  min?: number;
  max?: number;
  disabled?: boolean;
  label?: string;
}) => (
  <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-1">
    {Array.from({ length: max - min + 1 }, (_, i) => min + i).map((score) => {
      const selected = value === score;
      return (
        <button
          key={score}
          type="button"
          role="radio"
          aria-checked={selected}
          disabled={disabled}
          onClick={() => onChange(selected ? null : score)}
          className={cn(
            'size-8 rounded-lg border text-sm font-semibold tabular transition active:scale-95 disabled:opacity-50',
            selected
              ? cn(scoreColor(score), 'shadow-card')
              : value != null && score < value
                ? 'border-border bg-surface-3 text-muted'
                : 'border-border bg-surface text-muted hover:border-border-strong hover:text-foreground',
          )}
        >
          {score}
        </button>
      );
    })}
  </div>
);
