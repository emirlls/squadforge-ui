import { useTranslation } from 'react-i18next';

const items = ['forecast', 'kickoff', 'attendance', 'mvp', 'strength', 'board', 'leader', 'form'] as const;

/** A stadium LED board running the demo team's week. Always dark, like the real thing. */
export function ScoreTicker() {
  const { t } = useTranslation();
  const row = (copy: boolean) => (
    <ul className="flex shrink-0 items-center gap-10 pr-10" aria-hidden={copy || undefined}>
      {items.map((item) => (
        <li key={item} className="flex items-center gap-10 whitespace-nowrap">
          <span>{t(`landing.ticker.${item}`)}</span>
          <span className="size-1.5 rotate-45 bg-amber-300/80" />
        </li>
      ))}
    </ul>
  );

  return (
    <section
      aria-label={t('landing.ticker.label')}
      className="sf-ticker sf-led relative overflow-hidden border-y border-white/10 bg-[#04080a] py-3.5"
    >
      <div className="sf-ticker-track flex w-max font-display text-lg font-bold tracking-[0.2em] text-[#8ef5b0] uppercase [text-shadow:0_0_10px_rgba(74,222,128,0.65)] sm:text-xl">
        {row(false)}
        {row(true)}
      </div>
      <div className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-[#04080a]" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-[#04080a]" />
    </section>
  );
}
