import { Crown } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useLabels } from '@/features/lookups/queries';
import { SkillAttribute, TeamRole } from '@/shared/domain/enums';
import { isHexColor, readableTextColor } from '@/shared/lib/color';
import { cn } from '@/shared/lib/cn';
import { formatRating, ratingTier, type RatingTier } from '@/shared/lib/format';
import type { TeamMember } from '../types';

const tierStyles: Record<RatingTier, string> = {
  elite:
    'bg-[linear-gradient(155deg,#0f3b2f_0%,#14532d_40%,#065f46_70%,#a3e635_160%)] text-white border-lime-300/40',
  gold: 'bg-[linear-gradient(155deg,#3b2a05_0%,#7c5a0b_45%,#d4a017_100%)] text-amber-50 border-amber-300/40',
  silver: 'bg-[linear-gradient(155deg,#1e293b_0%,#475569_55%,#cbd5e1_140%)] text-slate-50 border-slate-300/30',
  bronze: 'bg-[linear-gradient(155deg,#2b1408_0%,#7c3a12_55%,#c2773a_120%)] text-orange-50 border-orange-300/30',
};

const featured: SkillAttribute[] = [
  SkillAttribute.Pace,
  SkillAttribute.Finishing,
  SkillAttribute.Passing,
  SkillAttribute.Dribbling,
  SkillAttribute.Defending,
  SkillAttribute.Physicality,
];

/** FIFA-style player card: overall rating, best position and the main attributes. */
export const PlayerCard = ({
  member,
  teamColor,
  isMe,
  onClick,
  className,
}: {
  member: TeamMember;
  teamColor?: string | null;
  isMe?: boolean;
  onClick?: () => void;
  className?: string;
}) => {
  const { t } = useTranslation();
  const labels = useLabels();
  const tier = ratingTier(member.overallRating);
  const ratings = new Map(member.skillRatings.map((r) => [r.attribute, r]));
  const rated = member.skillRatings.some((r) => r.voteCount > 0);
  const shirt = isHexColor(teamColor) ? teamColor : '#16a34a';
  const position = member.bestPosition ?? member.primaryPosition;

  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'group relative flex w-full flex-col overflow-hidden rounded-[22px] border p-4 text-left shadow-card transition duration-200 hover:-translate-y-0.5 hover:shadow-pop focus-visible:ring-4 focus-visible:ring-primary-soft',
        tierStyles[tier],
        className,
      )}
    >
      <span className="pointer-events-none absolute -top-16 -right-10 size-40 rounded-full bg-white/10 blur-2xl transition group-hover:bg-white/20" />
      <div className="relative flex items-start justify-between">
        <div className="leading-none">
          <div className="font-display text-4xl font-extrabold tabular">{formatRating(member.overallRating)}</div>
          <div className="mt-1 font-display text-sm font-bold tracking-widest opacity-90">
            {position ? labels.positionCode(position) : '—'}
          </div>
        </div>
        <div className="flex flex-col items-end gap-1">
          {member.role === TeamRole.HeadCoach && (
            <span className="inline-flex items-center gap-1 rounded-full bg-black/25 px-2 py-0.5 text-[10px] font-bold tracking-wide uppercase">
              <Crown className="size-3" /> {t('teams.coachBadge')}
            </span>
          )}
          {isMe && (
            <span className="rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-bold uppercase">{t('common.you')}</span>
          )}
        </div>
      </div>

      <div className="relative mx-auto my-3 grid size-16 place-items-center">
        <svg viewBox="0 0 64 64" className="absolute inset-0 size-full drop-shadow-lg" aria-hidden="true">
          <path
            d="M20 6 32 10 44 6 58 16 52 28 46 25V58H18V25L12 28 6 16Z"
            fill={shirt}
            stroke="rgba(255,255,255,0.6)"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </svg>
        <span className="relative mt-2 font-display text-xl font-extrabold" style={{ color: readableTextColor(shirt) }}>
          {member.shirtNumber ?? ''}
        </span>
      </div>

      <div className="relative truncate text-center font-display text-lg font-bold tracking-wide uppercase">
        {member.displayName}
      </div>

      <div className="relative mt-3 grid grid-cols-3 gap-x-2 gap-y-1 border-t border-white/15 pt-3 text-xs">
        {featured.map((attribute) => {
          const rating = ratings.get(attribute);
          return (
            <div key={attribute} className="flex items-baseline justify-between gap-1">
              <span className="font-display font-semibold tracking-wide opacity-75">
                {t(`enums.skillShort.${attribute}`)}
              </span>
              <span className={cn('font-bold tabular', !rating?.voteCount && 'opacity-50')}>
                {rating ? rating.value.toFixed(1) : '–'}
              </span>
            </div>
          );
        })}
      </div>
      {!rated && (
        <div className="relative mt-2 text-center text-[11px] opacity-70">{t('teams.squad.noSkillVotes')}</div>
      )}
    </button>
  );
};
