import { Check, Hourglass, X } from 'lucide-react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { BoardApplicationStatus } from '@/shared/domain/enums';
import { Badge } from '@/shared/ui/Badge';
import { applicationStatusTone } from '../model/listing';

const icons: Record<BoardApplicationStatus, ReactNode> = {
  [BoardApplicationStatus.Pending]: <Hourglass />,
  [BoardApplicationStatus.Accepted]: <Check />,
  [BoardApplicationStatus.Rejected]: <X />,
};

/** "Değerlendiriliyor", "Kabul edildi" or "Reddedildi". */
export const ApplicationStatusBadge = ({ status }: { status: BoardApplicationStatus }) => {
  const { t } = useTranslation();
  return (
    <Badge tone={applicationStatusTone(status)}>
      {icons[status]} {t(`enums.boardApplicationStatus.${status}`)}
    </Badge>
  );
};
