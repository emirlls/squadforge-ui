import { cn } from '@/shared/lib/cn';

interface SegmentedProps<T extends string | number> {
  value: T;
  onChange: (value: T) => void;
  options: { value: T; label: string; count?: number }[];
  className?: string;
  ariaLabel?: string;
}

export const Segmented = <T extends string | number>({
  value,
  onChange,
  options,
  className,
  ariaLabel,
}: SegmentedProps<T>) => (
  <div
    role="tablist"
    aria-label={ariaLabel}
    className={cn('inline-flex rounded-xl border border-border bg-surface-2 p-1', className)}
  >
    {options.map((option) => {
      const active = option.value === value;
      return (
        <button
          key={String(option.value)}
          type="button"
          role="tab"
          aria-selected={active}
          onClick={() => onChange(option.value)}
          className={cn(
            'inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-sm font-medium transition',
            active ? 'bg-surface text-foreground shadow-card' : 'text-muted hover:text-foreground',
          )}
        >
          {option.label}
          {option.count != null && (
            <span
              className={cn(
                'rounded-md px-1.5 text-[11px] tabular',
                active ? 'bg-primary-soft text-primary' : 'bg-surface-3 text-subtle',
              )}
            >
              {option.count}
            </span>
          )}
        </button>
      );
    })}
  </div>
);
