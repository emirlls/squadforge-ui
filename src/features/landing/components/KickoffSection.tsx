import { ArrowRight } from 'lucide-react';
import type { CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { Brand } from '@/app/layouts/Brand';
import { paths } from '@/shared/config/paths';
import { cn } from '@/shared/lib/cn';
import { ButtonLink } from '@/shared/ui/Button';
import { useInView } from '../hooks/motion';

/** Halfway line, centre circle and both boxes of a pitch seen from the side, drawn in when on screen. */
const lines = [
  'M500 0V500',
  'M500 160a90 90 0 1 1 0 180a90 90 0 1 1 0-180',
  'M0 110H150V390H0',
  'M1000 110H850V390H1000',
  'M0 190H55V310H0',
  'M1000 190H945V310H1000',
];

/** The closing call to action, on a floodlit pitch. */
export function KickoffSection() {
  const { t } = useTranslation();
  const [ref, inView] = useInView<HTMLDivElement>(0.35);

  return (
    <section aria-labelledby="kickoff-title" className="px-4 py-24 sm:px-6">
      <div
        ref={ref}
        className={cn(
          'relative mx-auto max-w-6xl overflow-hidden rounded-[2rem] px-6 py-20 text-center text-white shadow-pop sm:px-12 sm:py-24',
          inView && 'is-drawn',
        )}
      >
        <div className="pitch absolute inset-0" aria-hidden="true" />
        <div
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0.1),rgba(0,0,0,0.55))]"
          aria-hidden="true"
        />
        <svg
          viewBox="0 0 1000 500"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 size-full"
          fill="none"
          stroke="rgba(255,255,255,0.3)"
          strokeWidth="2"
          aria-hidden="true"
        >
          {lines.map((d, i) => (
            <path
              key={d}
              d={d}
              pathLength={1}
              className="sf-draw"
              style={{ '--delay': `${i * 120}ms` } as CSSProperties}
            />
          ))}
        </svg>

        <div className="relative">
          <h2
            id="kickoff-title"
            className="font-display text-5xl leading-[0.9] font-extrabold tracking-wide text-balance uppercase [text-shadow:0_4px_30px_rgba(0,0,0,0.35)] sm:text-7xl"
          >
            {t('landing.kickoff.title')}
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-lg text-white/85">{t('landing.kickoff.text')}</p>

          <ol className="mx-auto mt-9 flex max-w-2xl flex-wrap items-center justify-center gap-x-2 gap-y-3">
            {(['s1', 's2', 's3'] as const).map((step, index) => (
              <li key={step} className="flex items-center gap-2">
                {index > 0 && (
                  <span
                    className="hidden h-px w-8 border-t-2 border-dashed border-white/50 sm:block"
                    aria-hidden="true"
                  />
                )}
                <span className="flex items-center gap-2 rounded-full bg-black/35 py-1.5 pr-4 pl-1.5 text-sm font-semibold backdrop-blur-sm">
                  <span className="grid size-7 place-items-center rounded-full bg-white font-display text-base font-extrabold text-[#14532d]">
                    {index + 1}
                  </span>
                  {t(`landing.kickoff.${step}`)}
                </span>
              </li>
            ))}
          </ol>

          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <ButtonLink
              to={paths.register}
              size="lg"
              className="group bg-white text-[#0d1622] shadow-none hover:bg-white/90"
            >
              {t('landing.kickoff.primary')}
              <ArrowRight className="transition-transform group-hover:translate-x-0.5" />
            </ButtonLink>
            <ButtonLink
              to={paths.login}
              size="lg"
              variant="outline"
              className="border-white/50 text-white hover:bg-white/10"
            >
              {t('landing.kickoff.secondary')}
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}

export function LandingFooter() {
  const { t } = useTranslation();
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <Brand />
          <p className="mt-2 text-sm text-muted">{t('common.tagline')}</p>
        </div>
        <nav className="flex items-center gap-5 text-sm font-medium text-muted">
          <Link to={paths.login} className="hover:text-foreground">
            {t('landing.nav.signIn')}
          </Link>
          <Link to={paths.register} className="hover:text-foreground">
            {t('landing.kickoff.primary')}
          </Link>
        </nav>
        <p className="text-xs text-subtle">
          {t('landing.footer.rights', { year: new Date().getFullYear() })}
        </p>
      </div>
    </footer>
  );
}
