import { MAX_SCORE } from '@/shared/lib/score';
import { NumberStepper, type NumberStepperProps } from './NumberStepper';

/** A team's goals, always 0-99. The label names the team, so screen readers announce whose score changes. */
export const ScoreStepper = (props: Omit<NumberStepperProps, 'min' | 'max'>) => (
  <NumberStepper {...props} min={0} max={MAX_SCORE} />
);
