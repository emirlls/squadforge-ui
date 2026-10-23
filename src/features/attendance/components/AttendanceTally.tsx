import { useTranslation } from 'react-i18next';
import { cn } from '@/shared/lib/cn';
import { Badge } from '@/shared/ui/Badge';
import { answerSegments } from '../model/answers';
import type { AttendanceCounts } from '../types';
import { answerStyles } from './answerStyles';

/** The counts as coloured chips over a stacked bar; the bar's empty rest is who has not answered yet. */
export function AttendanceTally({ counts, className }: { counts: AttendanceCounts; className?: string }) {
  const { t } = useTranslation();
  const segments = answerSegments(counts);

  return (
    <div className={cn('space-y-2', className)}>
      <ul className="flex flex-wrap gap-1.5" aria-label={t('attendance.responses')}>
        {segments.map(({ key, count }) => {
          const { icon: Icon, tone } = answerStyles[key];
          return (
            <li key={key}>
              <Badge tone={tone}>
                <Icon /> {t(`attendance.answers.${key}`)} <span className="font-bold tabular">{count}</span>
              </Badge>
            </li>
          );
        })}
      </ul>
      <div className="flex h-1.5 overflow-hidden rounded-full bg-surface-3" aria-hidden="true">
        {segments
          .filter(({ key, percent }) => key !== 'noAnswer' && percent > 0)
          .map(({ key, percent }) => (
            <span
              key={key}
              className={cn('h-full transition-[width] duration-500', answerStyles[key].fill)}
              style={{ width: `${percent}%` }}
            />
          ))}
      </div>
    </div>
  );
}
