import { useEffect, useState, type MouseEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Brand } from '@/app/layouts/Brand';
import { LanguageSwitch, ThemeToggle } from '@/app/layouts/Preferences';
import { paths } from '@/shared/config/paths';
import { cn } from '@/shared/lib/cn';
import { ButtonLink } from '@/shared/ui/Button';
import { prefersReducedMotion } from '../hooks/motion';
import { landingSections } from '../model/sections';

const scrollTo = (id: string) => (event: MouseEvent<HTMLAnchorElement>) => {
  const target = document.getElementById(id);
  if (!target) return;
  event.preventDefault();
  target.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
};

export function LandingNav() {
  const { t } = useTranslation();
  const [scrolled, setScrolled] = useState(() => window.scrollY > 8);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const links = [
    { id: landingSections.week, label: t('landing.nav.week') },
    { id: landingSections.card, label: t('landing.nav.card') },
    { id: landingSections.season, label: t('landing.nav.season') },
  ];

  return (
    <header
      className={cn(
        'sticky top-0 z-50 border-b transition-[background-color,border-color] duration-300',
        scrolled ? 'glass border-border' : 'border-transparent',
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6">
        <Brand />
        <nav aria-label={t('landing.nav.sections')} className="ml-6 hidden items-center gap-1 md:flex">
          {links.map((link) => (
            <a
              key={link.id}
              href={`#${link.id}`}
              onClick={scrollTo(link.id)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-muted transition hover:bg-surface-2 hover:text-foreground"
            >
              {link.label}
            </a>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-1 sm:gap-2">
          <LanguageSwitch />
          <ThemeToggle />
          <ButtonLink to={paths.login} variant="ghost" size="sm" className="hidden sm:inline-flex">
            {t('landing.nav.signIn')}
          </ButtonLink>
          <ButtonLink to={paths.register} size="sm" className="hidden sm:inline-flex">
            {t('landing.nav.start')}
          </ButtonLink>
          <ButtonLink to={paths.login} size="sm" className="sm:hidden">
            {t('landing.nav.signIn')}
          </ButtonLink>
        </div>
      </div>
    </header>
  );
}
