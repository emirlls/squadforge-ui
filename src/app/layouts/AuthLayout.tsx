import { CalendarCheck2, Sparkles, Vote } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Outlet } from 'react-router';
import { Brand } from './Brand';
import { LanguageSwitch, ThemeToggle } from './Preferences';

/** Mini pitch with a 2-3-1 shape as the hero illustration. */
const HeroPitch = () => {
  const players: [number, number, string][] = [
    [50, 90, 'GK'],
    [28, 70, 'CB'],
    [72, 70, 'CB'],
    [18, 46, 'LM'],
    [50, 52, 'CM'],
    [82, 46, 'RM'],
    [50, 22, 'ST'],
  ];
  return (
    <div className="pitch relative aspect-[3/4] w-full max-w-xs overflow-hidden rounded-3xl border border-white/10 shadow-pop">
      <svg viewBox="0 0 100 133" className="absolute inset-0 size-full" fill="none" stroke="var(--pitch-line)" strokeWidth="0.6">
        <rect x="4" y="4" width="92" height="125" rx="1" />
        <line x1="4" y1="66.5" x2="96" y2="66.5" />
        <circle cx="50" cy="66.5" r="11" />
        <rect x="28" y="4" width="44" height="16" />
        <rect x="28" y="113" width="44" height="16" />
      </svg>
      {players.map(([x, y, code], i) => (
        <div
          key={i}
          className="absolute -translate-x-1/2 -translate-y-1/2 animate-slide-up"
          style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${i * 60}ms` }}
        >
          <div className="grid size-9 place-items-center rounded-full border-2 border-white/80 bg-[#0d1622] font-display text-xs font-bold text-white shadow-lg">
            {code}
          </div>
        </div>
      ))}
    </div>
  );
};

export function AuthLayout() {
  const { t } = useTranslation();
  const features = [
    { icon: <Sparkles />, text: t('auth.heroFeatureLineup') },
    { icon: <Vote />, text: t('auth.heroFeaturePolls') },
    { icon: <CalendarCheck2 />, text: t('auth.heroFeatureMatches') },
  ];

  return (
    <div className="grid min-h-dvh lg:grid-cols-[1.1fr_1fr]">
      <section className="relative hidden overflow-hidden border-r border-border bg-surface lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div className="absolute inset-0 hero-glow" />
        <Brand className="relative" />
        <div className="relative flex items-center gap-10">
          <div className="max-w-md">
            <h1 className="font-display text-5xl leading-[0.95] font-extrabold tracking-wide whitespace-pre-line uppercase xl:text-6xl">
              {t('auth.heroTitle')}
            </h1>
            <p className="mt-5 text-muted">{t('auth.heroText')}</p>
            <ul className="mt-8 space-y-3">
              {features.map((feature) => (
                <li key={feature.text} className="flex items-center gap-3 text-sm">
                  <span className="grid size-8 place-items-center rounded-lg bg-primary-soft text-primary [&_svg]:size-4">
                    {feature.icon}
                  </span>
                  {feature.text}
                </li>
              ))}
            </ul>
          </div>
          <div className="hidden flex-1 justify-center xl:flex">
            <HeroPitch />
          </div>
        </div>
        <p className="relative text-xs text-subtle">© {new Date().getFullYear()} SquadForge</p>
      </section>

      <section className="flex flex-col">
        <div className="flex items-center justify-between p-4 sm:p-6">
          <Brand className="lg:invisible" />
          <div className="flex items-center gap-1">
            <LanguageSwitch />
            <ThemeToggle />
          </div>
        </div>
        <div className="flex flex-1 items-center justify-center px-4 pb-16 sm:px-6">
          <div className="w-full max-w-sm animate-slide-up">
            <Outlet />
          </div>
        </div>
      </section>
    </div>
  );
}
