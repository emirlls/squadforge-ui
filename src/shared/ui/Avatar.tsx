import { colorFromString, initials, readableTextColor } from '@/shared/lib/color';
import { cn } from '@/shared/lib/cn';

const sizes = {
  xs: 'size-6 text-[10px]',
  sm: 'size-8 text-xs',
  md: 'size-10 text-sm',
  lg: 'size-14 text-lg',
};

export const Avatar = ({
  name,
  size = 'md',
  className,
}: {
  name: string;
  size?: keyof typeof sizes;
  className?: string;
}) => {
  const background = colorFromString(name);
  return (
    <span
      className={cn('inline-grid shrink-0 place-items-center rounded-full font-semibold', sizes[size], className)}
      style={{ background, color: readableTextColor(background) }}
      aria-hidden="true"
    >
      {initials(name)}
    </span>
  );
};
