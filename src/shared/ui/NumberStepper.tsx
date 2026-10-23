import { cva } from 'class-variance-authority';
import { Minus, Plus } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { clampInteger, parseIntegerInput } from '@/shared/lib/number';

const stepButton = cva(
  'grid shrink-0 place-items-center border border-border bg-surface text-foreground transition select-none hover:bg-surface-2 active:scale-95 disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      size: {
        md: 'size-9 rounded-lg [&_svg]:size-4',
        lg: 'size-10 rounded-xl [&_svg]:size-5',
      },
    },
  },
);

const valueInput = cva(
  'rounded-lg bg-transparent text-center font-display font-extrabold text-foreground tabular disabled:opacity-60',
  {
    variants: {
      size: {
        md: 'h-11 w-12 text-3xl',
        lg: 'h-16 w-14 text-5xl',
      },
    },
  },
);

export interface NumberStepperProps {
  value: number;
  onChange: (value: number) => void;
  /** Names what is counted, so screen readers announce what changes. */
  label: string;
  min: number;
  max: number;
  size?: 'md' | 'lg';
  disabled?: boolean;
}

/** A whole number: - / + buttons around a box that also takes typing and the arrow keys; always within min-max. */
export const NumberStepper = ({
  value,
  onChange,
  label,
  min,
  max,
  size = 'md',
  disabled,
}: NumberStepperProps) => {
  const { t } = useTranslation();
  const step = (delta: number) => onChange(clampInteger(value + delta, min, max));

  return (
    <div className="flex items-center gap-1" role="group" aria-label={label}>
      <button
        type="button"
        className={stepButton({ size })}
        aria-label={t('common.decrease')}
        disabled={disabled}
        onClick={() => step(-1)}
      >
        <Minus />
      </button>
      <input
        type="text"
        inputMode="numeric"
        pattern="[0-9]*"
        autoComplete="off"
        maxLength={String(max).length}
        role="spinbutton"
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        value={value}
        disabled={disabled}
        className={valueInput({ size })}
        onFocus={(event) => event.currentTarget.select()}
        onChange={(event) => onChange(parseIntegerInput(event.target.value, min, max))}
        onKeyDown={(event) => {
          if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
            event.preventDefault();
            step(event.key === 'ArrowUp' ? 1 : -1);
          }
        }}
      />
      <button
        type="button"
        className={stepButton({ size })}
        aria-label={t('common.increase')}
        disabled={disabled}
        onClick={() => step(1)}
      >
        <Plus />
      </button>
    </div>
  );
};
