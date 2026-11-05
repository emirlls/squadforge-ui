import { Check, RotateCcw } from 'lucide-react';
import { useEffect, useState, type PointerEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { playerCardTierStyles } from '@/features/teams/components/playerCardTiers';
import { Shirt } from '@/features/teams/components/PlayerCard';
import { getPositionCode, PlayerPosition, SkillAttribute } from '@/shared/domain/enums';
import { cn } from '@/shared/lib/cn';
import { formatRating, ratingTier, type RatingTier } from '@/shared/lib/format';
import { prefersReducedMotion, useInView, useReducedMotion } from '../hooks/motion';
import { landingSections } from '../model/sections';
import { Eyebrow, Reveal, SectionTitle } from './Showcase';

/** Everyone starts at 5.0; the demo striker's card after his teammates' votes (as in the squad screenshot). */
const START = 5;
const card = {
  name: 'Arda Koç',
  number: 9,
  overall: 8.3,
  votes: 12,
  skills: [
    [SkillAttribute.Pace, 8.2],
    [SkillAttribute.Finishing, 9.2],
    [SkillAttribute.Passing, 5.9],
    [SkillAttribute.Dribbling, 7.0],
    [SkillAttribute.Defending, 3.0],
    [SkillAttribute.Physicality, 6.9],
  ] as const,
};
const COUNT_MS = 2600;

/** Thresholds of `ratingTier`. */
const SILVER_FROM = 5.5;
const tiers: { tier: RatingTier; from: number | null; glow: string }[] = [
  { tier: 'bronze', from: null, glow: '#c2773a' },
  { tier: 'silver', from: SILVER_FROM, glow: '#94a3b8' },
  { tier: 'gold', from: 7, glow: '#d4a017' },
  { tier: 'elite', from: 8.5, glow: '#a3e635' },
];

const easeOut = (t: number) => 1 - (1 - t) ** 3;
const towards = (target: number, progress: number) => START + (target - START) * progress;

/** 0 → 1 while the votes are counted; restarts on `replay`. */
const useVoteCount = (run: boolean) => {
  const reducedMotion = useReducedMotion();
  const [progress, setProgress] = useState(() => (prefersReducedMotion() ? 1 : 0));
  const [round, setRound] = useState(0);

  useEffect(() => {
    if (!run || reducedMotion) return;
    let frame = 0;
    const startedAt = performance.now();
    const tick = (now: number) => {
      const elapsed = Math.min(1, (now - startedAt) / COUNT_MS);
      setProgress(easeOut(elapsed));
      if (elapsed < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [run, reducedMotion, round]);

  return { progress, reducedMotion, replay: () => setRound((value) => value + 1) };
};

/** Tilts the card towards the mouse and moves the light across it. */
const tilt = (event: PointerEvent<HTMLDivElement>) => {
  if (event.pointerType !== 'mouse' || prefersReducedMotion()) return;
  const element = event.currentTarget;
  const box = element.getBoundingClientRect();
  const x = (event.clientX - box.left) / box.width;
  const y = (event.clientY - box.top) / box.height;
  element.classList.add('is-tracking');
  element.style.setProperty('--ry', `${(x - 0.5) * 18}deg`);
  element.style.setProperty('--rx', `${(0.5 - y) * 14}deg`);
  element.style.setProperty('--gx', `${x * 100}%`);
  element.style.setProperty('--gy', `${y * 100}%`);
};

const untilt = (event: PointerEvent<HTMLDivElement>) => {
  const element = event.currentTarget;
  element.classList.remove('is-tracking');
  for (const property of ['--rx', '--ry', '--gx', '--gy']) element.style.removeProperty(property);
};

export function PlayerCardShowcase() {
  const { t } = useTranslation();
  const [ref, inView] = useInView<HTMLDivElement>(0.45);
  const { progress, reducedMotion, replay } = useVoteCount(inView);
  const overall = towards(card.overall, progress);
  const tier = ratingTier(overall);
  const glow = tiers.find((item) => item.tier === tier)?.glow;

  return (
    <section
      id={landingSections.card}
      aria-labelledby="card-title"
      className="relative scroll-mt-16 overflow-hidden border-y border-border bg-surface/60 py-24 lg:py-32"
    >
      <div className="mx-auto grid max-w-7xl items-center gap-16 px-4 sm:px-6 lg:grid-cols-[0.9fr_1.1fr]">
        <div ref={ref} className="relative flex justify-center">
          <div
            className="absolute top-1/2 left-1/2 size-80 -translate-1/2 rounded-full opacity-40 blur-3xl transition-colors duration-700"
            style={{ backgroundColor: glow }}
            aria-hidden="true"
          />
          <div
            className="sf-tilt relative w-[17rem] sm:w-[19rem]"
            onPointerMove={tilt}
            onPointerLeave={untilt}
          >
            <div
              role="img"
              aria-label={t('landing.card.cardLabel')}
              className="relative overflow-hidden rounded-[28px] border border-white/20 p-5 text-white shadow-pop sm:p-6"
            >
              {tiers.map((item) => (
                <div
                  key={item.tier}
                  className={cn(
                    'absolute inset-0 transition-opacity duration-700',
                    playerCardTierStyles[item.tier],
                    item.tier === tier ? 'opacity-100' : 'opacity-0',
                  )}
                />
              ))}
              <div className="sf-glare pointer-events-none absolute inset-0" />
              <span className="pointer-events-none absolute -top-16 -right-10 size-44 rounded-full bg-white/10 blur-2xl" />

              <div className="relative flex items-start justify-between">
                <div className="leading-none">
                  <div className="font-display text-6xl font-extrabold tabular">{formatRating(overall)}</div>
                  <div className="mt-1 font-display text-lg font-bold tracking-widest opacity-90">
                    {getPositionCode(PlayerPosition.Striker)}
                  </div>
                </div>
                <span className="rounded-full bg-black/25 px-2.5 py-1 text-xs font-bold tabular">
                  {t('landing.card.votes', { count: Math.round(card.votes * progress) })}
                </span>
              </div>
              <Shirt
                color="#1d6fe0"
                number={card.number}
                className="relative mx-auto my-5 size-24"
                numberClassName="mt-3 text-3xl"
              />
              <div className="relative text-center font-display text-2xl font-bold tracking-wide uppercase">
                {card.name}
              </div>
              <div className="relative mt-4 grid grid-cols-3 gap-x-3 gap-y-2 border-t border-white/15 pt-4 text-sm">
                {card.skills.map(([attribute, value]) => (
                  <div key={attribute} className="flex items-baseline justify-between gap-1">
                    <span className="font-display font-semibold tracking-wide opacity-75">
                      {t(`enums.skillShort.${attribute}`)}
                    </span>
                    <span className="font-bold tabular">{formatRating(towards(value, progress))}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <Reveal>
          <Eyebrow>{t('landing.card.eyebrow')}</Eyebrow>
          <SectionTitle id="card-title">{t('landing.card.title')}</SectionTitle>
          <p className="mt-5 max-w-xl text-lg text-muted">{t('landing.card.text')}</p>

          <ol
            aria-label={t('landing.card.tiersLabel')}
            className="mt-8 grid grid-cols-2 gap-2 sm:grid-cols-4"
          >
            {tiers.map((item) => (
              <li
                key={item.tier}
                aria-current={item.tier === tier || undefined}
                className={cn(
                  'rounded-xl border p-3 transition duration-300',
                  item.tier === tier ? 'border-primary bg-primary-soft' : 'border-border bg-surface',
                )}
              >
                <span className={cn('block h-2 rounded-full', playerCardTierStyles[item.tier])} />
                <div className="mt-2 font-display text-lg font-bold tracking-wide uppercase">
                  {t(`landing.card.tiers.${item.tier}`)}
                </div>
                <div className="text-xs text-muted tabular">
                  {item.from == null
                    ? t('landing.card.below', { value: formatRating(SILVER_FROM) })
                    : t('landing.card.from', { value: formatRating(item.from) })}
                </div>
              </li>
            ))}
          </ol>

          <ul className="mt-8 space-y-3">
            {(['p1', 'p2', 'p3'] as const).map((point) => (
              <li key={point} className="flex gap-3 text-sm leading-relaxed sm:text-base">
                <Check className="mt-0.5 size-5 shrink-0 text-primary" />
                {t(`landing.card.${point}`)}
              </li>
            ))}
          </ul>

          {!reducedMotion && (
            <button
              type="button"
              onClick={replay}
              disabled={progress < 1}
              className="mt-8 inline-flex items-center gap-2 rounded-xl border border-border px-4 py-2 text-sm font-semibold transition hover:bg-surface-2 disabled:opacity-40"
            >
              <RotateCcw className="size-4" />
              {t('landing.card.replay')}
            </button>
          )}
        </Reveal>
      </div>
    </section>
  );
}
