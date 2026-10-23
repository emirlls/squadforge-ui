import { useTranslation } from 'react-i18next';
import { useTeamContext } from '@/features/teams/context';
import { cn } from '@/shared/lib/cn';
import { answerChoices, answerKeyOf } from '../model/answers';
import { useRespondToAttendancePoll } from '../queries';
import type { AttendancePollSummary } from '../types';
import { answerStyles } from './answerStyles';

/** Var / Belki / Yok toggles showing the caller's answer; a tap saves it right away. */
export function AnswerButtons({
  poll,
  className,
}: {
  poll: Pick<AttendancePollSummary, 'id' | 'teamId' | 'myAnswer'>;
  className?: string;
}) {
  const { t } = useTranslation();
  const { myMember } = useTeamContext();
  const respond = useRespondToAttendancePoll(poll.teamId, poll.id, myMember?.id ?? null);

  return (
    <div
      role="group"
      aria-label={t('attendance.myAnswer')}
      className={cn('grid grid-cols-3 gap-2', className)}
    >
      {answerChoices.map((answer) => {
        const key = answerKeyOf(answer);
        const { icon: Icon, selected } = answerStyles[key];
        const active = poll.myAnswer === answer;
        return (
          <button
            key={answer}
            type="button"
            aria-pressed={active}
            onClick={() => !active && respond.mutate(answer)}
            className={cn(
              'inline-flex h-12 items-center justify-center gap-2 rounded-xl border-2 px-2 text-sm font-semibold transition select-none active:scale-[0.98] sm:text-base [&_svg]:size-5 [&_svg]:shrink-0',
              active
                ? selected
                : 'border-border bg-surface text-muted hover:border-border-strong hover:text-foreground',
            )}
          >
            <Icon /> {t(`attendance.answers.${key}`)}
          </button>
        );
      })}
    </div>
  );
}
