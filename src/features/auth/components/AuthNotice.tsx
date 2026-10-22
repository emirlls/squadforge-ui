import type { ReactNode } from 'react';
import { cn } from '@/shared/lib/cn';

const tones = {
  primary: { box: 'border-primary/30 bg-primary-soft', icon: 'text-primary' },
  warning: { box: 'border-warning/30 bg-warning-soft', icon: 'text-warning' },
};

/** Boxed message on the auth pages (link sent, address confirmed, confirmation needed). */
export function AuthNotice({
  icon,
  title,
  children,
  tone = 'primary',
  role = 'status',
}: {
  icon: ReactNode;
  title: ReactNode;
  children?: ReactNode;
  tone?: keyof typeof tones;
  role?: 'status' | 'alert';
}) {
  return (
    <div
      role={role}
      className={cn('flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-sm text-foreground', tones[tone].box)}
    >
      <span className={cn('mt-0.5 shrink-0 [&_svg]:size-4', tones[tone].icon)}>{icon}</span>
      <div className="min-w-0 flex-1">
        <p className="font-semibold">{title}</p>
        {children && <div className="mt-1 text-muted">{children}</div>}
      </div>
    </div>
  );
}
