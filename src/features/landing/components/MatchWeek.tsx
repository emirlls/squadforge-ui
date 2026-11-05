import { CalendarCheck2, LayoutGrid, Swords, Target, Vote, type LucideIcon } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/shared/lib/cn';
import attendanceAt2x from '../assets/attendance-2x.webp';
import attendanceAt1x from '../assets/attendance-1x.webp';
import lineupAt2x from '../assets/lineup-2x.webp';
import lineupAt1x from '../assets/lineup-1x.webp';
import matchAt2x from '../assets/match-2x.webp';
import matchAt1x from '../assets/match-1x.webp';
import predictionsAt2x from '../assets/predictions-2x.webp';
import predictionsAt1x from '../assets/predictions-1x.webp';
import squadAt2x from '../assets/squad-2x.webp';
import squadAt1x from '../assets/squad-1x.webp';
import { landingSections } from '../model/sections';
import { BrowserFrame, Eyebrow, Reveal, Screenshot, SectionTitle, type Shot } from './Showcase';

type StepKey = 'attendance' | 'lineup' | 'predictions' | 'match' | 'squad';

const steps: { key: StepKey; icon: LucideIcon; shot: Shot }[] = [
  { key: 'attendance', icon: CalendarCheck2, shot: { x1: attendanceAt1x, x2: attendanceAt2x } },
  { key: 'lineup', icon: LayoutGrid, shot: { x1: lineupAt1x, x2: lineupAt2x } },
  { key: 'predictions', icon: Target, shot: { x1: predictionsAt1x, x2: predictionsAt2x } },
  { key: 'match', icon: Swords, shot: { x1: matchAt1x, x2: matchAt2x } },
  { key: 'squad', icon: Vote, shot: { x1: squadAt1x, x2: squadAt2x } },
];

/** The step crossing the middle of the screen. */
const useActiveStep = () => {
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(Number((entry.target as HTMLElement).dataset.step));
        }
      },
      { rootMargin: '-50% 0px -50% 0px' },
    );
    refs.current.forEach((element) => element && observer.observe(element));
    return () => observer.disconnect();
  }, []);

  return {
    active,
    register: (index: number) => (element: HTMLElement | null) => void (refs.current[index] = element),
  };
};

/**
 * A match week, Monday to Friday, told as a scroll story: the days scroll by on the left while the app screen for
 * the current day stays on the right. On small screens every day carries its own screenshot.
 */
export function MatchWeek() {
  const { t } = useTranslation();
  const { active, register } = useActiveStep();
  const current = steps[active] ?? steps[0];
  const railStart = 50 / steps.length;

  return (
    <section
      id={landingSections.week}
      aria-labelledby="week-title"
      className="relative mx-auto max-w-7xl scroll-mt-16 px-4 pt-24 pb-12 sm:px-6 lg:pt-32"
    >
      <Reveal className="max-w-3xl">
        <Eyebrow>{t('landing.week.eyebrow')}</Eyebrow>
        <SectionTitle id="week-title">{t('landing.week.title')}</SectionTitle>
        <p className="mt-5 max-w-2xl text-lg text-muted">{t('landing.week.text')}</p>
      </Reveal>

      <div className="mt-10 grid gap-x-16 lg:mt-0 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <div className="relative lg:pl-12">
          {/* The week's progress: a ball rolling down the touchline. */}
          <div
            className="absolute left-[7px] hidden w-0.5 rounded bg-border lg:block"
            style={{ top: `${railStart}%`, bottom: `${railStart}%` }}
          >
            <div
              className="w-full rounded bg-primary transition-[height] duration-500"
              style={{ height: `${(active / (steps.length - 1)) * 100}%` }}
            />
          </div>
          <div
            className="absolute left-0 hidden size-4 -translate-y-1/2 rounded-full border-2 border-primary bg-background shadow-[0_0_0_6px_var(--primary-soft)] transition-[top] duration-500 lg:block"
            style={{ top: `${((active + 0.5) / steps.length) * 100}%` }}
            aria-hidden="true"
          />

          {steps.map((step, index) => {
            const Icon = step.icon;
            const isActive = index === active;
            return (
              <article
                key={step.key}
                ref={register(index)}
                data-step={index}
                aria-labelledby={`week-${step.key}`}
                className="flex flex-col justify-center py-12 lg:min-h-[80vh] lg:py-0"
              >
                <div className="flex items-end gap-4">
                  <span
                    aria-hidden="true"
                    className={cn(
                      'sf-outline font-display text-[4.5rem] leading-[0.78] font-extrabold tracking-wide sm:text-[6rem]',
                      isActive && 'is-active',
                    )}
                  >
                    {t(`landing.week.${step.key}.day`)}
                  </span>
                  <div className="pb-0.5">
                    <div className="text-xs font-semibold tracking-[0.22em] text-muted uppercase">
                      {t(`landing.week.${step.key}.dayName`)}
                    </div>
                    <div className="mt-1.5 inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-2.5 py-0.5 text-xs font-semibold text-primary">
                      <Icon className="size-3.5" />
                      {t(`landing.week.${step.key}.tag`)}
                    </div>
                  </div>
                </div>
                <h3
                  id={`week-${step.key}`}
                  className="mt-6 font-display text-3xl leading-none font-extrabold tracking-wide text-balance uppercase sm:text-4xl"
                >
                  {t(`landing.week.${step.key}.title`)}
                </h3>
                <p className="mt-4 max-w-lg leading-relaxed text-muted">
                  {t(`landing.week.${step.key}.text`)}
                </p>
                <ul className="mt-5 flex flex-wrap gap-2">
                  {(['p1', 'p2', 'p3'] as const).map((point) => (
                    <li
                      key={point}
                      className="rounded-full border border-border bg-surface px-3 py-1 text-sm"
                    >
                      {t(`landing.week.${step.key}.${point}`)}
                    </li>
                  ))}
                </ul>
                <BrowserFrame className="mt-8 lg:hidden">
                  <Screenshot shot={step.shot} alt={t(`landing.week.${step.key}.alt`)} />
                </BrowserFrame>
              </article>
            );
          })}
        </div>

        <div className="hidden lg:block" aria-hidden="true">
          <div className="sticky top-[calc(50vh-15rem)]">
            <div className="relative">
              <BrowserFrame>
                {steps.map((step, index) => (
                  <Screenshot
                    key={step.key}
                    shot={step.shot}
                    alt=""

                    className={cn(
                      'absolute inset-0 transition duration-700',
                      index === active ? 'scale-100 opacity-100' : 'scale-[1.03] opacity-0',
                    )}
                  />
                ))}
              </BrowserFrame>
              <div
                key={current.key}
                className="sf-pop absolute -bottom-6 -left-8 rounded-2xl border border-border bg-surface px-5 py-3 shadow-pop"
              >
                <div className="text-[11px] font-semibold tracking-[0.2em] text-muted uppercase">
                  {t(`landing.week.${current.key}.dayName`)} · {t(`landing.week.${current.key}.tag`)}
                </div>
                <div className="mt-0.5 font-display text-2xl font-extrabold tracking-wide">
                  {t(`landing.week.${current.key}.callout`)}
                </div>
              </div>
              <div className="absolute -top-4 -right-3 rounded-full bg-foreground px-3 py-1 font-display text-sm font-bold tracking-widest text-background tabular">
                0{active + 1} / 0{steps.length}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
