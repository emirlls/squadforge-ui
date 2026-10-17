import { useEffect, useId, useRef, type ReactNode } from 'react';
import { cn } from '@/shared/lib/cn';

interface CheckboxProps {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  label: ReactNode;
  description?: ReactNode;
  /** Some, but not all, children are checked. */
  indeterminate?: boolean;
  disabled?: boolean;
  className?: string;
}

/** Native checkbox (keyboard and screen reader friendly) with the app's accent color. */
export const Checkbox = ({ checked, onCheckedChange, label, description, indeterminate, disabled, className }: CheckboxProps) => {
  const id = useId();
  const ref = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (ref.current) ref.current.indeterminate = !!indeterminate && !checked;
  }, [indeterminate, checked]);

  return (
    <label
      htmlFor={id}
      className={cn('flex cursor-pointer items-start gap-2.5', disabled && 'cursor-not-allowed opacity-70', className)}
    >
      <input
        ref={ref}
        id={id}
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onCheckedChange(e.target.checked)}
        className="mt-0.5 size-4 shrink-0 cursor-pointer rounded accent-[var(--primary)] disabled:cursor-not-allowed"
      />
      <span className="min-w-0">
        <span className="block text-sm">{label}</span>
        {description && <span className="mt-0.5 block text-xs text-muted">{description}</span>}
      </span>
    </label>
  );
};
