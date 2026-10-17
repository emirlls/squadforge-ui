import { isHexColor, readableTextColor } from '@/shared/lib/color';
import { cn } from '@/shared/lib/cn';
import { formatRating, ratingTier } from '@/shared/lib/format';

const ratingColors = {
  elite: 'bg-lime-400 text-lime-950',
  gold: 'bg-amber-400 text-amber-950',
  silver: 'bg-slate-200 text-slate-900',
  bronze: 'bg-orange-300 text-orange-950',
};

/** Shirt with number, name and rating as shown on the pitch. */
export const PlayerToken = ({
  name,
  shirtNumber,
  rating,
  ratingPending,
  color,
  captain,
  positionCode,
  dragging,
  highlighted,
}: {
  name: string;
  shirtNumber: number | null;
  rating: number | null;
  ratingPending?: boolean;
  color: string | null | undefined;
  captain?: boolean;
  positionCode?: string;
  dragging?: boolean;
  highlighted?: boolean;
}) => {
  const shirt = isHexColor(color) ? color : '#16a34a';
  return (
    <div className={cn('flex w-[5.5rem] flex-col items-center transition', dragging && 'scale-110 opacity-90')}>
      <div className="relative">
        <div
          className={cn(
            'grid size-12 place-items-center rounded-full border-2 border-white/90 font-display text-lg font-extrabold shadow-[0_6px_14px_rgba(0,0,0,0.35)] sm:size-13',
            highlighted && 'ring-4 ring-white/70',
          )}
          style={{ background: shirt, color: readableTextColor(shirt) }}
        >
          {shirtNumber ?? name.charAt(0).toLocaleUpperCase()}
        </div>
        {captain && (
          <span className="absolute -top-1 -left-1 grid size-5 place-items-center rounded-full bg-amber-400 text-[10px] font-black text-amber-950 shadow">
            C
          </span>
        )}
        {rating != null && (
          <span
            className={cn(
              'absolute -top-1 -right-2 rounded-md px-1 text-[10px] font-bold tabular shadow',
              ratingColors[ratingTier(rating)],
              ratingPending && 'opacity-60',
            )}
          >
            {formatRating(rating)}
          </span>
        )}
      </div>
      <div className="mt-1 max-w-full truncate rounded-md bg-black/55 px-1.5 py-0.5 text-[11px] font-semibold text-white backdrop-blur-sm">
        {name}
      </div>
      {positionCode && (
        <div className="mt-0.5 font-display text-[10px] font-bold tracking-widest text-white/80">{positionCode}</div>
      )}
    </div>
  );
};
