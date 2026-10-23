import { Crown } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useLabels } from '@/features/lookups/queries';
import { SkillAttribute } from '@/shared/domain/enums';
import { useImageFallback } from '@/shared/hooks/useImageFallback';
import { isHexColor, readableTextColor } from '@/shared/lib/color';
import { cn } from '@/shared/lib/cn';
import { formatRating, ratingTier, type RatingTier } from '@/shared/lib/format';
import { hasSkillVotes, type PlayerCardView } from '../model/playerCard';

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

/** Badges on top of a photo get a darker, blurred backing to stay readable. */
const ON_PHOTO_BADGE = 'bg-black/45 backdrop-blur-sm';

/** The team shirt in the team colour with the shirt number on it. */
const Shirt = ({
  color,
  number,
  className,
  numberClassName,
}: {
  color: string;
  number: number | null;
  className?: string;
  numberClassName?: string;
}) => (
  <div className={cn('relative grid place-items-center', className)}>
    <svg viewBox="0 0 64 64" className="absolute inset-0 size-full drop-shadow-lg" aria-hidden="true">
      <path
        d="M20 6 32 10 44 6 58 16 52 28 46 25V58H18V25L12 28 6 16Z"
        fill={color}
        stroke="rgba(255,255,255,0.6)"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
    <span
      className={cn('relative font-display font-extrabold', numberClassName)}
      style={{ color: readableTextColor(color) }}
    >
      {number ?? ''}
    </span>
  </div>
);

/**
 * FIFA-style player card: overall rating, best position and the main attributes. With a profile photo the picture
 * is the card art, fading into the tier gradient, and the shirt shrinks to a badge under the position; without one
 * the shirt is the art. A button with `onClick`, a plain card otherwise.
 */
export const PlayerCard = ({
  card,
  teamColor,
  isMe,
  onClick,
  className,
}: {
  card: PlayerCardView;
  teamColor?: string | null;
  isMe?: boolean;
  onClick?: () => void;
  className?: string;
}) => {
  const { t } = useTranslation();
  const labels = useLabels();
  const tier = ratingTier(card.overallRating);
  const ratings = new Map(card.skillRatings.map((r) => [r.attribute, r]));
  const rated = hasSkillVotes(card.skillRatings);
  const shirt = isHexColor(teamColor) ? teamColor : '#16a34a';
  const photo = useImageFallback(card.photoUrl);

  const rootClassName = cn(
    'relative flex w-full flex-col overflow-hidden rounded-[22px] border p-4 text-left shadow-card',
    onClick &&
      'group transition duration-200 hover:-translate-y-0.5 hover:shadow-pop focus-visible:ring-4 focus-visible:ring-primary-soft',
    tierStyles[tier],
    className,
  );

  const content = (
    <>
      <span className="pointer-events-none absolute -top-16 -right-10 size-40 rounded-full bg-white/10 blur-2xl transition group-hover:bg-white/20" />
      {/* Before the header in the DOM, so the rating and badges paint over it. Spans the header and the art row. */}
      {photo.src && (
        <img
          src={photo.src}
          alt=""
          onError={photo.onError}
          loading="lazy"
          decoding="async"
          draggable={false}
          className="pointer-events-none absolute top-0 right-0 h-40 w-3/4 object-cover mask-b-from-50% mask-l-from-55% transition duration-300 motion-safe:group-hover:scale-105"
        />
      )}
      <div className="relative flex items-start justify-between">
        <div className={cn('leading-none', photo.src && 'drop-shadow-md')}>
          <div className="font-display text-4xl font-extrabold tabular">{formatRating(card.overallRating)}</div>
          <div className="mt-1 font-display text-sm font-bold tracking-widest opacity-90">
            {card.position ? labels.positionCode(card.position) : '—'}
          </div>
        </div>
        <div className="flex flex-col items-end gap-1">
          {card.isHeadCoach && (
            <span
              className={cn(
                'inline-flex items-center gap-1 rounded-full bg-black/25 px-2 py-0.5 text-[10px] font-bold tracking-wide uppercase',
                photo.src && ON_PHOTO_BADGE,
              )}
            >
              <Crown className="size-3" /> {t('teams.coachBadge')}
            </span>
          )}
          {isMe && (
            <span
              className={cn(
                'rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-bold uppercase',
                photo.src && ON_PHOTO_BADGE,
              )}
            >
              {t('common.you')}
            </span>
          )}
        </div>
      </div>

      {photo.src ? (
        // Same height as the shirt below, so cards with and without a photo line up in the squad grid.
        <div className="relative my-3 h-16">
          <Shirt
            color={shirt}
            number={card.shirtNumber}
            className="absolute top-0 left-0 size-9"
            numberClassName="mt-1 text-sm"
          />
        </div>
      ) : (
        <Shirt color={shirt} number={card.shirtNumber} className="mx-auto my-3 size-16" numberClassName="mt-2 text-xl" />
      )}

      <div className="relative truncate text-center font-display text-lg font-bold tracking-wide uppercase">
        {card.displayName}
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
    </>
  );

  return onClick ? (
    <button type="button" onClick={onClick} className={rootClassName}>
      {content}
    </button>
  ) : (
    <div className={rootClassName}>{content}</div>
  );
};
