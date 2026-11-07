import type { RatingTier } from '@/shared/lib/format';

/** The player card's look per rating tier: the squad cards and the landing page's showcase card. */
export const playerCardTierStyles: Record<RatingTier, string> = {
  elite:
    'bg-[linear-gradient(155deg,#0f3b2f_0%,#14532d_40%,#065f46_70%,#a3e635_160%)] text-white border-lime-300/40',
  gold: 'bg-[linear-gradient(155deg,#3b2a05_0%,#7c5a0b_45%,#d4a017_100%)] text-amber-50 border-amber-300/40',
  silver:
    'bg-[linear-gradient(155deg,#1e293b_0%,#475569_55%,#cbd5e1_140%)] text-slate-50 border-slate-300/30',
  bronze:
    'bg-[linear-gradient(155deg,#2b1408_0%,#7c3a12_55%,#c2773a_120%)] text-orange-50 border-orange-300/30',
};

/** A gradient stop: position in percent along the gradient line (may pass 100, as in CSS) and colour. */
export type GradientStop = readonly [percent: number, color: string];

export interface PlayerCardTierPalette {
  /** CSS gradient angle, in degrees. */
  angle: number;
  stops: readonly GradientStop[];
  text: string;
  border: string;
}

/**
 * The same tiers as plain colours, for drawing the card on a canvas (the shareable image). Keep in step with
 * {@link playerCardTierStyles}: Tailwind only sees literal class names, so the two cannot share one definition.
 */
export const playerCardTierPalettes: Record<RatingTier, PlayerCardTierPalette> = {
  elite: {
    angle: 155,
    stops: [
      [0, '#0f3b2f'],
      [40, '#14532d'],
      [70, '#065f46'],
      [160, '#a3e635'],
    ],
    text: '#ffffff',
    border: 'rgba(190, 242, 100, 0.4)',
  },
  gold: {
    angle: 155,
    stops: [
      [0, '#3b2a05'],
      [45, '#7c5a0b'],
      [100, '#d4a017'],
    ],
    text: '#fffbeb',
    border: 'rgba(252, 211, 77, 0.4)',
  },
  silver: {
    angle: 155,
    stops: [
      [0, '#1e293b'],
      [55, '#475569'],
      [140, '#cbd5e1'],
    ],
    text: '#f8fafc',
    border: 'rgba(203, 213, 225, 0.3)',
  },
  bronze: {
    angle: 155,
    stops: [
      [0, '#2b1408'],
      [55, '#7c3a12'],
      [120, '#c2773a'],
    ],
    text: '#fff7ed',
    border: 'rgba(253, 186, 116, 0.3)',
  },
};
