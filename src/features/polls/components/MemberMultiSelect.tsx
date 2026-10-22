import { Check } from 'lucide-react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/shared/lib/cn';
import { formatRating } from '@/shared/lib/format';
import { Avatar } from '@/shared/ui/Avatar';

interface Option {
  id: string;
  name: string;
  hint?: string;
  rating?: number;
  /** Shown next to the name, e.g. a "just joined" mark. */
  badge?: ReactNode;
}

/** Grid of selectable players with a select-all toggle. */
export const MemberMultiSelect = ({
  options,
  selected,
  onChange,
}: {
  options: Option[];
  selected: string[];
  onChange: (ids: string[]) => void;
}) => {
  const { t } = useTranslation();
  const set = new Set(selected);
  const allSelected = options.length > 0 && options.every((o) => set.has(o.id));

  const toggle = (id: string) => onChange(set.has(id) ? selected.filter((s) => s !== id) : [...selected, id]);

  return (
    <div>
      <div className="mb-2 flex justify-end">
        <button
          type="button"
          className="text-xs font-medium text-primary hover:underline"
          onClick={() => onChange(allSelected ? [] : options.map((o) => o.id))}
        >
          {t('lineups.selectAll')}
        </button>
      </div>
      <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
        {options.map((option) => {
          const active = set.has(option.id);
          return (
            <button
              key={option.id}
              type="button"
              aria-pressed={active}
              aria-label={option.name}
              onClick={() => toggle(option.id)}
              className={cn(
                'flex items-center gap-2.5 rounded-xl border px-2.5 py-2 text-left transition',
                active ? 'border-primary bg-primary-soft' : 'border-border hover:border-border-strong',
              )}
            >
              <Avatar name={option.name} size="xs" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium">{option.name}</span>
                {option.hint && <span className="block text-xs text-muted">{option.hint}</span>}
              </span>
              {option.badge}
              {option.rating != null && <span className="text-xs text-muted tabular">{formatRating(option.rating)}</span>}
              <span
                className={cn(
                  'grid size-5 place-items-center rounded-md border transition',
                  active ? 'border-primary bg-primary text-primary-foreground' : 'border-border-strong',
                )}
              >
                {active && <Check className="size-3.5" />}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
