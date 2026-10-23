import { cn } from '@/shared/lib/cn';

/** A home - away score in the scoreboard font; size it with the class name. */
export const Scoreline = ({
  home,
  away,
  className,
}: {
  home: number | null;
  away: number | null;
  className?: string;
}) => (
  <span className={cn('font-display font-extrabold whitespace-nowrap tabular', className)}>
    {home} <span className="text-subtle">-</span> {away}
  </span>
);
