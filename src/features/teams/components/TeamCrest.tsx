import { useState } from 'react';
import { initials, isHexColor, readableTextColor } from '@/shared/lib/color';
import { cn } from '@/shared/lib/cn';
import type { TeamBrand } from '../types';

const sizes = {
  xs: 'size-6 text-[9px] rounded-md',
  sm: 'size-8 text-[11px] rounded-lg',
  md: 'size-11 text-sm rounded-xl',
  lg: 'size-16 text-xl rounded-2xl',
  xl: 'size-24 text-3xl rounded-3xl',
};

/** Team logo from MinIO, or a shield in the team colors with the short name. */
export const TeamCrest = ({
  team,
  size = 'md',
  className,
}: {
  team: TeamBrand;
  size?: keyof typeof sizes;
  className?: string;
}) => {
  const [failed, setFailed] = useState(false);
  const primary = isHexColor(team.primaryColor) ? team.primaryColor : '#16a34a';
  const secondary = isHexColor(team.secondaryColor) ? team.secondaryColor : primary;
  const label = (team.shortName || initials(team.name, 3)).slice(0, 4).toLocaleUpperCase();

  if (team.logoUrl && !failed) {
    return (
      <img
        src={team.logoUrl}
        alt={team.name}
        onError={() => setFailed(true)}
        className={cn('shrink-0 border border-border bg-white object-contain', sizes[size], className)}
        loading="lazy"
      />
    );
  }

  return (
    <span
      role="img"
      aria-label={team.name}
      className={cn(
        'relative inline-grid shrink-0 place-items-center overflow-hidden font-display font-extrabold tracking-wider',
        sizes[size],
        className,
      )}
      style={{
        background: `linear-gradient(135deg, ${primary} 0 58%, ${secondary} 58% 100%)`,
        color: readableTextColor(primary),
      }}
    >
      <span className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.35),transparent_55%)]" />
      <span className="relative drop-shadow-sm">{label}</span>
    </span>
  );
};
