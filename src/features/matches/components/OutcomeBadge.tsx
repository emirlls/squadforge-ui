import { useTranslation } from 'react-i18next';
import { MatchOutcome } from '@/shared/domain/enums';
import { Badge } from '@/shared/ui/Badge';

const outcomeTone = {
  [MatchOutcome.Win]: 'success',
  [MatchOutcome.Draw]: 'neutral',
  [MatchOutcome.Loss]: 'danger',
} as const;

/** Galibiyet / Beraberlik / Mağlubiyet in green, grey and red. */
export const OutcomeBadge = ({ outcome, className }: { outcome: MatchOutcome; className?: string }) => {
  const { t } = useTranslation();
  return (
    <Badge tone={outcomeTone[outcome]} className={className}>
      {t(`enums.outcome.${outcome}`)}
    </Badge>
  );
};
