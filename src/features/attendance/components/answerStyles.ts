import { Check, CircleDashed, CircleHelp, X, type LucideIcon } from 'lucide-react';
import type { BadgeTone } from '@/shared/ui/Badge';
import type { AnswerKey } from '../model/answers';

interface AnswerStyle {
  icon: LucideIcon;
  /** Count chip. */
  tone: BadgeTone;
  /** Bar segment and group marker. */
  fill: string;
  /** A chosen answer button. */
  selected: string;
}

/** Var green, Belki amber, Yok red, Cevapsız muted: the same colours on chips, bars, buttons and groups. */
export const answerStyles: Record<AnswerKey, AnswerStyle> = {
  yes: {
    icon: Check,
    tone: 'success',
    fill: 'bg-primary',
    selected: 'border-primary bg-primary-soft text-primary',
  },
  maybe: {
    icon: CircleHelp,
    tone: 'warning',
    fill: 'bg-warning',
    selected: 'border-warning bg-warning-soft text-warning',
  },
  no: { icon: X, tone: 'danger', fill: 'bg-danger', selected: 'border-danger bg-danger-soft text-danger' },
  noAnswer: { icon: CircleDashed, tone: 'neutral', fill: 'bg-border-strong', selected: '' },
};
