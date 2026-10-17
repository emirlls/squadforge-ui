import { cn } from '@/shared/lib/cn';

export const Spinner = ({ className }: { className?: string }) => (
  <svg className={cn('size-5 animate-spin', className)} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.2" strokeWidth="3" />
    <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
  </svg>
);

export const PageLoader = ({ label }: { label?: string }) => (
  <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3 text-muted" role="status">
    <Spinner className="size-7 text-primary" />
    {label && <span className="text-sm">{label}</span>}
  </div>
);

export const FullScreenLoader = () => (
  <div className="flex min-h-dvh items-center justify-center bg-background" role="status">
    <div className="flex flex-col items-center gap-4">
      <img src="/favicon.svg" alt="" className="size-12 animate-pulse" />
      <Spinner className="size-5 text-primary" />
    </div>
  </div>
);
