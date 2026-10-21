import { Languages, Moon, Sun } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { supportedLanguages } from '@/shared/i18n';
import { useTheme } from '@/shared/hooks/useTheme';
import { cn } from '@/shared/lib/cn';
import { Tooltip } from '@/shared/ui/Tooltip';

export const ThemeToggle = ({ className }: { className?: string }) => {
  const { t } = useTranslation();
  const { theme, toggle } = useTheme();
  const label = theme === 'dark' ? t('nav.lightTheme') : t('nav.darkTheme');
  return (
    <Tooltip content={label}>
      <button
        type="button"
        onClick={toggle}
        aria-label={label}
        className={cn(
          'grid size-9 place-items-center rounded-xl text-muted transition hover:bg-surface-2 hover:text-foreground',
          className,
        )}
      >
        {theme === 'dark' ? <Sun className="size-4" /> : <Moon className="size-4" />}
      </button>
    </Tooltip>
  );
};

export const LanguageSwitch = ({ className }: { className?: string }) => {
  const { t, i18n } = useTranslation();
  const current = i18n.resolvedLanguage ?? 'tr';
  const next = supportedLanguages.find((l) => l.code !== current) ?? supportedLanguages[0];
  return (
    <Tooltip content={`${t('nav.language')}: ${next.label}`}>
      <button
        type="button"
        onClick={() => void i18n.changeLanguage(next.code)}
        aria-label={`${t('nav.language')}: ${next.label}`}
        className={cn(
          'inline-flex h-9 items-center gap-1.5 rounded-xl px-2.5 text-xs font-semibold text-muted uppercase transition hover:bg-surface-2 hover:text-foreground',
          className,
        )}
      >
        <Languages className="size-4" />
        {current}
      </button>
    </Tooltip>
  );
};
