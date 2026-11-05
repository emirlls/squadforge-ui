import { ArrowRight, Lock } from 'lucide-react';
import type { CSSProperties, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { paths } from '@/shared/config/paths';
import { cn } from '@/shared/lib/cn';
import { ButtonLink } from '@/shared/ui/Button';
import { useInView } from '../hooks/motion';

/**
 * An app screen captured at 1x and 2x (lossless, 5:4). The window was narrowed for the capture, so the UI shows at
 * close to its real size inside the frames instead of a shrunk desktop layout.
 */
export interface Shot {
  x1: string;
  x2: string;
}

/** Fades and lifts its content in when it scrolls into view. */
export const Reveal = ({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) => {
  const [ref, inView] = useInView<HTMLDivElement>(0.15);
  return (
    <div
      ref={ref}
      className={cn('sf-reveal', inView && 'is-in', className)}
      style={{ '--delay': `${delay}ms` } as CSSProperties}
    >
      {children}
    </div>
  );
};

export const Eyebrow = ({ children, className }: { children: ReactNode; className?: string }) => (
  <p className={cn('font-display text-sm font-bold tracking-[0.28em] text-primary uppercase', className)}>
    {children}
  </p>
);

export const SectionTitle = ({
  children,
  className,
  id,
}: {
  children: ReactNode;
  className?: string;
  id?: string;
}) => (
  <h2
    id={id}
    className={cn(
      'mt-3 font-display text-4xl leading-[0.95] font-extrabold tracking-wide text-balance uppercase sm:text-5xl lg:text-6xl',
      className,
    )}
  >
    {children}
  </h2>
);

export const Screenshot = ({ shot, alt, className }: { shot: Shot; alt: string; className?: string }) => (
  <img
    src={shot.x1}
    srcSet={`${shot.x1} 1x, ${shot.x2} 2x`}
    width={800}
    height={640}
    alt={alt}
    loading="lazy"
    decoding="async"
    draggable={false}
    className={cn('block size-full object-cover object-top', className)}
  />
);

/** A dark browser window around app screenshots (the screenshots are of the dark theme). */
export const BrowserFrame = ({ children, className }: { children: ReactNode; className?: string }) => (
  <div
    className={cn(
      'overflow-hidden rounded-2xl border border-white/10 bg-[#080b10] shadow-[0_30px_80px_-30px_rgba(0,0,0,0.6)]',
      className,
    )}
  >
    <div
      className="flex h-9 items-center gap-1.5 border-b border-white/5 bg-[#10161d] px-3.5"
      aria-hidden="true"
    >
      <span className="size-2.5 rounded-full bg-white/15" />
      <span className="size-2.5 rounded-full bg-white/15" />
      <span className="size-2.5 rounded-full bg-white/15" />
      <span className="ml-3 flex h-6 w-full max-w-56 items-center gap-1.5 rounded-md bg-black/35 px-2.5 text-[11px] text-white/45">
        <Lock className="size-3" />
        squadforge.com.tr
      </span>
    </div>
    <div className="relative aspect-[5/4]">{children}</div>
  </div>
);

export const PhoneFrame = ({
  src,
  alt,
  className,
  style,
}: {
  src: string;
  alt: string;
  className?: string;
  style?: CSSProperties;
}) => (
  <div
    className={cn(
      'rounded-[2.4rem] bg-[#0b0f13] p-2 shadow-[0_40px_90px_-30px_rgba(0,0,0,0.7)] ring-1 ring-white/10',
      className,
    )}
    style={style}
  >
    <img
      src={src}
      alt={alt}
      width={600}
      height={1298}
      loading="lazy"
      decoding="async"
      draggable={false}
      className="block w-full rounded-[1.9rem]"
    />
  </div>
);

/**
 * The way in: everything starts at sign-in (a team is built after signing in); visitors without an account get
 * the sign-up link, as on the login page.
 */
export const SignInCta = ({ onPitch, className }: { onPitch?: boolean; className?: string }) => {
  const { t } = useTranslation();
  return (
    <div className={className}>
      <ButtonLink
        to={paths.login}
        size="lg"
        className={cn('group', onPitch && 'bg-white text-[#0d1622] shadow-none hover:bg-white/90')}
      >
        {t('auth.signIn')}
        <ArrowRight className="transition-transform group-hover:translate-x-0.5" />
      </ButtonLink>
      <p className={cn('mt-4 text-sm', onPitch ? 'text-white/80' : 'text-muted')}>
        {t('auth.noAccount')}{' '}
        <Link
          to={paths.register}
          className={cn(
            'font-semibold underline-offset-4 hover:underline',
            onPitch ? 'text-white' : 'text-primary',
          )}
        >
          {t('auth.goToRegister')}
        </Link>
      </p>
    </div>
  );
};
