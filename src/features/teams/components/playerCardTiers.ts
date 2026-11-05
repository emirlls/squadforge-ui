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
