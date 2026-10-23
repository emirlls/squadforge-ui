import { Clock, Lock } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { formatWeekdayDateTime } from '@/shared/lib/datetime';
import { cn } from '@/shared/lib/cn';

/** Until when the caller can predict ("locks at kick-off"), or that predictions are closed. */
export function PredictionLockNote({
  open,
  kickoffAt,
  className,
}: {
  open: boolean;
  kickoffAt: string | null;
  className?: string;
}) {
  const { t } = useTranslation();
  const Icon = open ? Clock : Lock;
  return (
    <p className={cn('flex items-center gap-1.5 text-xs text-muted', className)}>
      <Icon className="size-3.5 shrink-0" />
      {!open
        ? t('predictions.closed')
        : kickoffAt
          ? t('predictions.locksAt', { when: formatWeekdayDateTime(kickoffAt) })
          : t('predictions.openUntilScore')}
    </p>
  );
}
