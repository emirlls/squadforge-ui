import type { ReactNode } from 'react';
import { cn } from '@/shared/lib/cn';

/** A part of a prediction card under a divider, with an optional small title and something beside it. */
export const CardSection = ({
  title,
  aside,
  className,
  children,
}: {
  title?: ReactNode;
  aside?: ReactNode;
  className?: string;
  children: ReactNode;
}) => (
  <section className={cn('border-t border-border p-4', className)}>
    {title && (
      <div className="mb-3 flex items-center justify-between gap-2">
        <h3 className="text-xs font-semibold tracking-wide text-muted uppercase">{title}</h3>
        {aside}
      </div>
    )}
    {children}
  </section>
);
