import { Home, ShieldOff, TriangleAlert } from 'lucide-react';
import { type ReactNode, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { isRouteErrorResponse, useRouteError } from 'react-router';
import { getErrorMessage } from '@/shared/api/errors';
import { paths } from '@/shared/config/paths';
import { canReloadForNewBuild, isStaleChunkError, reloadForNewBuild } from '@/shared/lib/staleBuild';
import { ButtonLink } from '@/shared/ui/Button';
import { PageLoader } from '@/shared/ui/Spinner';

const StatusLayout = ({
  code,
  icon,
  title,
  text,
}: {
  code: string;
  icon: ReactNode;
  title: string;
  text: string;
}) => {
  const { t } = useTranslation();
  return (
    <div className="relative flex min-h-[70vh] flex-col items-center justify-center overflow-hidden px-6 py-16 text-center">
      <div className="pointer-events-none absolute inset-0 hero-glow opacity-60" />
      <div className="relative font-display text-[7rem] leading-none font-extrabold tracking-tight text-surface-3 select-none sm:text-[10rem]">
        {code}
      </div>
      <div className="relative -mt-10 grid size-16 place-items-center rounded-2xl border border-border bg-surface text-primary shadow-card [&_svg]:size-7">
        {icon}
      </div>
      <h1 className="relative mt-5 font-display text-3xl font-extrabold tracking-wide uppercase">{title}</h1>
      <p className="relative mt-2 max-w-md text-sm text-muted">{text}</p>
      <ButtonLink to={paths.home} className="relative mt-6">
        <Home /> {t('pages.goHome')}
      </ButtonLink>
    </div>
  );
};

export function NotFoundPage() {
  const { t } = useTranslation();
  return <StatusLayout code="404" icon={<TriangleAlert />} title={t('pages.notFoundTitle')} text={t('pages.notFoundText')} />;
}

export function ForbiddenPage() {
  const { t } = useTranslation();
  return <StatusLayout code="403" icon={<ShieldOff />} title={t('pages.forbiddenTitle')} text={t('pages.forbiddenText')} />;
}

/** Route error boundary (render errors and failed lazy chunks). */
export function RouteErrorPage() {
  const { t } = useTranslation();
  const error = useRouteError();
  // A chunk of an older build that is gone after a deploy: reload into the current build instead of failing
  // (unless that was just tried, then the error is real and shown).
  const [reloading] = useState(() => isStaleChunkError(error) && canReloadForNewBuild());
  useEffect(() => {
    if (reloading) reloadForNewBuild();
  }, [reloading]);

  if (reloading) return <PageLoader />;
  if (isRouteErrorResponse(error) && error.status === 404) return <NotFoundPage />;

  return (
    <StatusLayout
      code="500"
      icon={<TriangleAlert />}
      title={t('pages.errorTitle')}
      text={error instanceof Error ? getErrorMessage(error) : t('pages.errorText')}
    />
  );
}
