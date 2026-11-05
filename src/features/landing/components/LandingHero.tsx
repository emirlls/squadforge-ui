import { ArrowRight, LogIn } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { paths } from '@/shared/config/paths';
import { cn } from '@/shared/lib/cn';
import { ButtonLink } from '@/shared/ui/Button';
import { prefersReducedMotion, useInView, useReducedMotion } from '../hooks/motion';
import { HUDDLE_FINAL_STAGE, HuddleStage, huddleStageDuration } from '../model/huddle';
import { HeroHuddle } from './HeroHuddle';

/**
 * Steps the hero animation forward once `started` (the stage is on screen: below the fold on small phones, it waits
 * for the visitor). With reduced motion it starts at the end.
 */
const useHuddleTimeline = (started: boolean) => {
  const [stage, setStage] = useState(() => (prefersReducedMotion() ? HUDDLE_FINAL_STAGE : 0));

  useEffect(() => {
    if (!started || stage >= HUDDLE_FINAL_STAGE) return;
    const timer = window.setTimeout(() => setStage((current) => current + 1), huddleStageDuration(stage));
    return () => window.clearTimeout(timer);
  }, [started, stage]);

  return { stage, replay: () => setStage(0) };
};

/** A football pitch's halfway line and centre circle behind the hero, barely there. */
const CentreCircle = () => (
  <svg
    viewBox="0 0 800 800"
    className="pointer-events-none absolute top-1/2 left-[62%] hidden size-[56rem] -translate-1/2 text-foreground opacity-[0.05] lg:block"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    aria-hidden="true"
  >
    <circle cx="400" cy="400" r="260" />
    <circle cx="400" cy="400" r="6" fill="currentColor" />
    <path d="M400 0V800" />
  </svg>
);

export function LandingHero() {
  const { t } = useTranslation();
  const reducedMotion = useReducedMotion();
  const [stageRef, stageInView] = useInView<HTMLDivElement>(0.4);
  const { stage, replay } = useHuddleTimeline(stageInView);
  const answered = stage >= HuddleStage.Pitch;

  return (
    <section aria-labelledby="landing-title" className="relative overflow-hidden">
      <div className="sf-floodlights" aria-hidden="true" />
      <div className="pointer-events-none absolute inset-0 hero-glow" aria-hidden="true" />
      <CentreCircle />

      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 pt-10 pb-16 sm:px-6 lg:min-h-[calc(100svh-4rem)] lg:grid-cols-[1.15fr_0.85fr] lg:gap-16 lg:py-14">
        <div className="animate-slide-up">
          <p className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary-soft px-3 py-1 text-xs font-semibold text-primary">
            <span className="size-1.5 animate-pulse rounded-full bg-primary" />
            {t('landing.hero.eyebrow')}
          </p>

          <h1
            id="landing-title"
            className="mt-6 font-display text-[clamp(3rem,11vw,5.5rem)] leading-[0.88] font-extrabold tracking-wide uppercase lg:text-[clamp(3rem,6.4vw,6.25rem)]"
          >
            <span
              className={cn(
                'relative inline-block whitespace-nowrap transition-colors duration-500',
                answered && 'text-muted',
              )}
            >
              {t('landing.hero.question')}
              <svg
                viewBox="0 0 300 30"
                preserveAspectRatio="none"
                className={cn(
                  'sf-strike absolute top-[38%] -left-[3%] h-[0.32em] w-[106%] text-primary',
                  answered && 'is-on',
                )}
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M3 20C48 12 92 22 140 15S236 8 297 13"
                  pathLength={1}
                  stroke="currentColor"
                  strokeWidth="7"
                  strokeLinecap="round"
                />
              </svg>
            </span>
            <span
              className={cn(
                'block text-primary transition duration-700 ease-out motion-reduce:transition-none',
                answered ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0',
              )}
            >
              {t('landing.hero.answer')}
            </span>
          </h1>

          <p className="mt-6 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
            {t('landing.hero.lead')}
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink to={paths.register} size="lg" className="group">
              {t('landing.hero.primary')}
              <ArrowRight className="transition-transform group-hover:translate-x-0.5" />
            </ButtonLink>
            <ButtonLink to={paths.login} size="lg" variant="outline">
              <LogIn />
              {t('landing.hero.secondary')}
            </ButtonLink>
          </div>
          <p className="mt-4 text-sm text-subtle">{t('landing.hero.note')}</p>
        </div>

        <div ref={stageRef}>
          <HeroHuddle stage={stage} reducedMotion={reducedMotion} onReplay={replay} />
        </div>
      </div>
    </section>
  );
}
