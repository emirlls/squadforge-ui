import { BarChart3, Megaphone, type LucideIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import boardLarge from '../assets/board-1400.webp';
import boardSmall from '../assets/board-720.webp';
import statsLarge from '../assets/stats-1400.webp';
import statsSmall from '../assets/stats-720.webp';
import { landingSections } from '../model/sections';
import { BrowserFrame, Eyebrow, Reveal, Screenshot, SectionTitle, type Shot } from './Showcase';

const panels: { key: 'stats' | 'board'; icon: LucideIcon; shot: Shot; className: string; sizes: string }[] = [
  {
    key: 'stats',
    icon: BarChart3,
    shot: { small: statsSmall, large: statsLarge },
    className: 'lg:col-span-7',
    sizes: '(min-width: 1024px) 720px, 92vw',
  },
  {
    key: 'board',
    icon: Megaphone,
    shot: { small: boardSmall, large: boardLarge },
    className: 'lg:col-span-5 lg:mt-32',
    sizes: '(min-width: 1024px) 520px, 92vw',
  },
];

/** Statistics and the open board: what keeps going between match weeks. */
export function SeasonSection() {
  const { t } = useTranslation();
  return (
    <section
      id={landingSections.season}
      aria-labelledby="season-title"
      className="mx-auto max-w-7xl scroll-mt-16 px-4 py-24 sm:px-6 lg:py-32"
    >
      <Reveal className="max-w-3xl">
        <Eyebrow>{t('landing.season.eyebrow')}</Eyebrow>
        <SectionTitle id="season-title">{t('landing.season.title')}</SectionTitle>
      </Reveal>

      <div className="mt-14 grid gap-14 lg:grid-cols-12 lg:gap-10">
        {panels.map((panel, index) => {
          const Icon = panel.icon;
          return (
            <Reveal key={panel.key} delay={index * 120} className={panel.className}>
              <figure className="group">
                <BrowserFrame className="transition duration-500 group-hover:-translate-y-1.5 group-hover:shadow-[0_40px_90px_-30px_rgba(0,0,0,0.7)]">
                  <Screenshot
                    shot={panel.shot}
                    alt={t(`landing.season.${panel.key}.alt`)}
                    sizes={panel.sizes}
                  />
                </BrowserFrame>
                <figcaption className="mt-6 flex gap-4">
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary">
                    <Icon className="size-5" />
                  </span>
                  <div>
                    <h3 className="font-display text-2xl font-extrabold tracking-wide uppercase">
                      {t(`landing.season.${panel.key}.title`)}
                    </h3>
                    <p className="mt-1.5 max-w-lg leading-relaxed text-muted">
                      {t(`landing.season.${panel.key}.text`)}
                    </p>
                  </div>
                </figcaption>
              </figure>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}
