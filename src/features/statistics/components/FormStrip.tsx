import { useTranslation } from 'react-i18next';
import { MatchOutcome } from '@/shared/domain/enums';
import { cn } from '@/shared/lib/cn';

const colors = {
  [MatchOutcome.Win]: 'bg-primary text-primary-foreground',
  [MatchOutcome.Draw]: 'bg-surface-3 text-muted',
  [MatchOutcome.Loss]: 'bg-danger text-white',
};

/** Recent results, most recent first. */
export const FormStrip = ({ form, size = 'md' }: { form: MatchOutcome[]; size?: 'sm' | 'md' }) => {
  const { t } = useTranslation();
  if (!form.length) return <span className="text-sm text-muted">{t('stats.noForm')}</span>;
  return (
    <div className="flex gap-1.5">
      {form.map((outcome, i) => (
        <span
          key={i}
          title={t(`enums.outcome.${outcome}`)}
          className={cn(
            'grid place-items-center rounded-lg font-display font-bold',
            size === 'md' ? 'size-9 text-base' : 'size-6 text-xs',
            colors[outcome],
            i === 0 && size === 'md' && 'ring-2 ring-offset-2 ring-offset-surface ring-current/30',
          )}
        >
          {t(`enums.outcomeShort.${outcome}`)}
        </span>
      ))}
    </div>
  );
};
