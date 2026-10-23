import { useImageFallback } from '@/shared/hooks/useImageFallback';
import { colorFromString, initials, isHexColor, readableTextColor } from '@/shared/lib/color';
import { cn } from '@/shared/lib/cn';

const sizes = {
  xs: 'size-6 text-[10px]',
  sm: 'size-8 text-xs',
  md: 'size-10 text-sm',
  lg: 'size-14 text-xl',
  xl: 'size-24 text-4xl',
};

export type MemberAvatarSize = keyof typeof sizes;

/**
 * A player's profile photo; without one (or while photos are switched off) the shirt number, or the initials, in
 * the team colour. Decorative: the name is expected next to it.
 */
export const MemberAvatar = ({
  name,
  photoUrl,
  shirtNumber,
  color,
  size = 'md',
  className,
}: {
  name: string;
  photoUrl?: string | null;
  shirtNumber?: number | null;
  /** Team colour of the fallback; a colour derived from the name without one. */
  color?: string | null;
  size?: MemberAvatarSize;
  className?: string;
}) => {
  const photo = useImageFallback(photoUrl);
  const shape = cn('shrink-0 rounded-full', sizes[size], className);

  if (photo.src) {
    return (
      <img
        src={photo.src}
        alt=""
        aria-hidden="true"
        onError={photo.onError}
        loading="lazy"
        decoding="async"
        draggable={false}
        className={cn('bg-surface-3 object-cover', shape)}
      />
    );
  }

  const background = isHexColor(color) ? color : colorFromString(name);
  return (
    <span
      aria-hidden="true"
      className={cn('inline-grid place-items-center font-display font-extrabold tabular', shape)}
      style={{
        background: `radial-gradient(circle at 30% 20%, rgba(255,255,255,0.3), transparent 60%), ${background}`,
        color: readableTextColor(background),
      }}
    >
      {shirtNumber ?? initials(name)}
    </span>
  );
};
