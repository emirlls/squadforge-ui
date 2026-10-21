import { Ban, CheckCircle2, Clock, Hourglass, Swords } from 'lucide-react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { MatchStatus } from '@/shared/domain/enums';
import { Badge, type BadgeTone } from '@/shared/ui/Badge';

const styles: Record<MatchStatus, { tone: BadgeTone; icon: ReactNode }> = {
  [MatchStatus.AwaitingOpponent]: { tone: 'warning', icon: <Hourglass /> },
  [MatchStatus.Scheduled]: { tone: 'info', icon: <Swords /> },
  [MatchStatus.ResultPending]: { tone: 'warning', icon: <Clock /> },
  [MatchStatus.Completed]: { tone: 'success', icon: <CheckCircle2 /> },
  [MatchStatus.Cancelled]: { tone: 'neutral', icon: <Ban /> },
};

export const MatchStatusBadge = ({ status }: { status: MatchStatus }) => {
  const { t } = useTranslation();
  const style = styles[status];
  return (
    <Badge tone={style.tone}>
      {style.icon}
      {t(`enums.matchStatus.${status}`)}
    </Badge>
  );
};
