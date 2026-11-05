import { Languages, Link2, Radio, type LucideIcon } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import phoneCard from '../assets/phone-card.webp';
import phoneLineup from '../assets/phone-lineup.webp';
import { prefersReducedMotion } from '../hooks/motion';
import { Eyebrow, PhoneFrame, Reveal, SectionTitle } from './Showcase';

const points: { key: 'live' | 'invite' | 'prefs'; icon: LucideIcon }[] = [
  { key: 'live', icon: Radio },
  { key: 'invite', icon: Link2 },
  { key: 'prefs', icon: Languages },
];

/** Sets --p on the element: -1 below the middle of the screen, 0 in the middle, 1 above it. */
const useScrollParallax = <T extends HTMLElement>() => {
  const ref = useRef<T>(null);
  useEffect(() => {
    const element = ref.current;
    if (!element || prefersReducedMotion()) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const box = element.getBoundingClientRect();
      const offset = (window.innerHeight / 2 - (box.top + box.height / 2)) / window.innerHeight;
      element.style.setProperty('--p', Math.max(-1, Math.min(1, offset)).toFixed(3));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    schedule();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, []);
  return ref;
};

/** The phone screens, drifting apart as the section scrolls by. */
export function PocketSection() {
  const { t } = useTranslation();
  const phones = useScrollParallax<HTMLDivElement>();

  return (
    <section
      aria-labelledby="pocket-title"
      className="relative overflow-hidden border-t border-border bg-surface/60"
    >
      <div className="pointer-events-none absolute inset-0 hero-glow opacity-60" aria-hidden="true" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-16 px-4 py-24 sm:px-6 lg:grid-cols-2 lg:py-28">
        <Reveal>
          <Eyebrow>{t('landing.mobile.eyebrow')}</Eyebrow>
          <SectionTitle id="pocket-title">{t('landing.mobile.title')}</SectionTitle>
          <p className="mt-5 max-w-xl text-lg text-muted">{t('landing.mobile.text')}</p>
          <ul className="mt-8 space-y-4">
            {points.map(({ key, icon: Icon }) => (
              <li key={key} className="flex gap-4">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-border bg-surface text-primary">
                  <Icon className="size-5" />
                </span>
                <span className="pt-2 leading-relaxed">{t(`landing.mobile.${key}`)}</span>
              </li>
            ))}
          </ul>
        </Reveal>

        <div ref={phones} className="relative mx-auto h-[30rem] w-full max-w-md sm:h-[36rem]">
          <PhoneFrame
            src={phoneLineup}
            alt={t('landing.mobile.altLineup')}
            className="absolute top-10 left-[2%] w-[50%] -rotate-6"
            style={{ translate: '0 calc(var(--p, 0) * 36px)' }}
          />
          <PhoneFrame
            src={phoneCard}
            alt={t('landing.mobile.altCard')}
            className="absolute top-0 right-[2%] w-[50%] rotate-[5deg]"
            style={{ translate: '0 calc(var(--p, 0) * -48px)' }}
          />
        </div>
      </div>
    </section>
  );
}
