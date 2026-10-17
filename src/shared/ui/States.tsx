import { AlertTriangle, RotateCcw } from 'lucide-react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { getErrorMessage } from '@/shared/api/errors';
import { cn } from '@/shared/lib/cn';
import { Button } from './Button';

export const EmptyState = ({
  icon,
  title,
  description,
  action,
  className,
}: {
  icon?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  className?: string;
}) => (
  <div
    className={cn(
      'flex flex-col items-center justify-center rounded-2xl border border-dashed border-border-strong px-6 py-12 text-center',
      className,
    )}
  >
    {icon && (
      <div className="mb-4 grid size-14 place-items-center rounded-2xl bg-primary-soft text-primary [&_svg]:size-7">
        {icon}
      </div>
    )}
    <h3 className="font-display text-xl font-bold tracking-wide uppercase">{title}</h3>
    {description && <p className="mt-1.5 max-w-md text-sm text-muted">{description}</p>}
    {action && <div className="mt-5 flex flex-wrap justify-center gap-2">{action}</div>}
  </div>
);

export const ErrorState = ({
  error,
  onRetry,
  className,
}: {
  error: unknown;
  onRetry?: () => void;
  className?: string;
}) => {
  const { t } = useTranslation();
  return (
    <div
      role="alert"
      className={cn(
        'flex flex-col items-center gap-3 rounded-2xl border border-danger/25 bg-danger-soft px-6 py-10 text-center',
        className,
      )}
    >
      <AlertTriangle className="size-7 text-danger" />
      <p className="max-w-md text-sm text-foreground">{getErrorMessage(error)}</p>
      {onRetry && (
        <Button variant="secondary" size="sm" onClick={onRetry}>
          <RotateCcw /> {t('common.retry')}
        </Button>
      )}
    </div>
  );
};

export const Skeleton = ({ className }: { className?: string }) => (
  <div className={cn('animate-pulse rounded-xl bg-surface-3', className)} />
);

export const PageHeader = ({
  title,
  description,
  actions,
  eyebrow,
}: {
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  eyebrow?: ReactNode;
}) => (
  <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
    <div className="min-w-0">
      {eyebrow && <div className="mb-1 text-xs font-semibold tracking-[0.18em] text-primary uppercase">{eyebrow}</div>}
      <h1 className="font-display text-3xl font-extrabold tracking-wide uppercase sm:text-4xl">{title}</h1>
      {description && <p className="mt-1 text-sm text-muted">{description}</p>}
    </div>
    {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
  </div>
);

export const SectionTitle = ({ children, action }: { children: ReactNode; action?: ReactNode }) => (
  <div className="mb-3 flex items-center justify-between gap-3">
    <h2 className="font-display text-lg font-bold tracking-wide text-foreground uppercase">{children}</h2>
    {action}
  </div>
);
