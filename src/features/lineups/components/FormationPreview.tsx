import { cn } from '@/shared/lib/cn';
import { PitchMarkings } from './PitchMarkings';

/** Small read-only pitch with the formation's slots (and optionally who plays where). */
export const FormationPreview = ({
  slots,
  labels,
  className,
}: {
  slots: { x: number; y: number; positionCode: string; slotIndex?: number; index?: number }[];
  /** Text per slot (e.g. shirt number or initials); falls back to the position code. */
  labels?: (string | null)[];
  className?: string;
}) => (
  <div className={cn('pitch relative aspect-[68/100] w-full overflow-hidden rounded-xl', className)}>
    <PitchMarkings />
    {slots.map((slot, i) => (
      <span
        key={slot.slotIndex ?? slot.index ?? i}
        className="absolute grid size-6 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-white/80 bg-black/60 font-display text-[9px] font-bold text-white"
        style={{ left: `${slot.x}%`, top: `${100 - slot.y}%` }}
      >
        {labels?.[i] ?? slot.positionCode}
      </span>
    ))}
  </div>
);
