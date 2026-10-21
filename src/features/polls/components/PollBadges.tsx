import { Ban, CheckCircle2, CircleDot, Sparkles, Trophy } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { PollPurpose, PollStatus } from '@/shared/domain/enums';
import { Badge, LiveDot } from '@/shared/ui/Badge';

export const PollStatusBadge = ({ status }: { status: PollStatus }) => {
  const { t } = useTranslation();
  if (status === PollStatus.Open) {
    return (
      <Badge tone="success">
        <LiveDot className="size-1.5" /> {t(`enums.pollStatus.${status}`)}
      </Badge>
    );
  }
  return (
    <Badge tone={status === PollStatus.Closed ? 'info' : 'neutral'}>
      {status === PollStatus.Closed ? <CheckCircle2 /> : <Ban />}
      {t(`enums.pollStatus.${status}`)}
    </Badge>
  );
};

export const PollPurposeBadge = ({ purpose }: { purpose: PollPurpose }) => {
  const { t } = useTranslation();
  return (
    <Badge tone="outline">
      {purpose === PollPurpose.SkillAssessment ? <Sparkles /> : <Trophy />}
      {t(`enums.pollPurpose.${purpose}`)}
    </Badge>
  );
};

export const PollPurposeIcon = ({ purpose }: { purpose: PollPurpose }) =>
  purpose === PollPurpose.SkillAssessment ? (
    <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-info-soft text-info">
      <Sparkles className="size-5" />
    </span>
  ) : (
    <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-warning-soft text-warning">
      <Trophy className="size-5" />
    </span>
  );

export const VotedMark = ({ voted }: { voted: boolean }) => {
  const { t } = useTranslation();
  return voted ? (
    <Badge tone="success">
      <CheckCircle2 /> {t('polls.hasVoted')}
    </Badge>
  ) : (
    <Badge tone="warning">
      <CircleDot /> {t('polls.notVoted')}
    </Badge>
  );
};
