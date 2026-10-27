import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRight, BadgeCheck, LinkIcon, LogIn, Send } from 'lucide-react';
import { useEffect, useMemo, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Link, useSearchParams } from 'react-router';
import { z } from 'zod';
import { loginWithReturn, paths, safeReturnUrl } from '@/shared/config/paths';
import { useCooldown } from '@/shared/hooks/useCooldown';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { Button, ButtonLink } from '@/shared/ui/Button';
import { Field, Input } from '@/shared/ui/Form';
import { PageLoader } from '@/shared/ui/Spinner';
import { ErrorState } from '@/shared/ui/States';
import { AuthNotice } from '../components/AuthNotice';
import { CaptchaNotice } from '../components/CaptchaNotice';
import { RESEND_COOLDOWN_SECONDS } from '../components/ResendConfirmationButton';
import { useCaptcha } from '../hooks/useCaptcha';
import { isConfirmationLinkRejected } from '../model/accountErrors';
import { useConfirmEmail, useIsAuthenticated, useSendEmailConfirmation } from '../queries';
import type { ConfirmEmailInput } from '../types';

/** The link cannot work any more: mails a fresh one, leading to the same place as the old one. */
function RequestNewLink({ returnUrl, loginHref }: { returnUrl?: string; loginHref: string | null }) {
  const { t } = useTranslation();
  const captcha = useCaptcha('email-confirmation');
  const send = useSendEmailConfirmation(captcha.getToken);
  const cooldown = useCooldown(RESEND_COOLDOWN_SECONDS);

  const schema = useMemo(
    () => z.object({ userNameOrEmail: z.string().trim().min(1, t('validation.required')) }),
    [t],
  );
  type Values = z.infer<typeof schema>;

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { userNameOrEmail: '' } });

  return (
    <>
      <form
        className="mt-6 space-y-4"
        noValidate
        onSubmit={handleSubmit(({ userNameOrEmail }) =>
          send.mutate({ userNameOrEmail, returnUrl }, { onSuccess: cooldown.start }),
        )}
      >
        <AuthNotice tone="warning" icon={<LinkIcon />} title={t('auth.confirmLinkInvalidTitle')}>
          {t('auth.confirmLinkInvalidText')}
        </AuthNotice>
        <Field label={t('auth.userNameOrEmail')} error={errors.userNameOrEmail?.message}>
          <Input autoComplete="username" autoFocus {...register('userNameOrEmail')} />
        </Field>
        {captcha.widget}
        <Button type="submit" size="lg" className="w-full" loading={send.isPending} disabled={cooldown.remaining > 0}>
          {!send.isPending && <Send />}
          {captcha.verifying
            ? t('captcha.verifying')
            : cooldown.remaining > 0
              ? t('auth.resendConfirmationIn', { count: cooldown.remaining })
              : t('auth.requestNewLink')}
        </Button>
      </form>
      <CaptchaNotice className="mt-3" />

      {loginHref && (
        <p className="mt-6 text-center text-sm text-muted">
          {t('auth.confirmedAlready')}{' '}
          <Link to={loginHref} className="font-semibold text-primary hover:underline">
            {t('auth.goToLogin')}
          </Link>
        </p>
      )}
    </>
  );
}

/**
 * Opened from the emailed link: /confirm-email?userId=…&token=…[&returnUrl=…]. Works signed in as well, for
 * a user confirming a changed address.
 */
export default function ConfirmEmailPage() {
  const { t } = useTranslation();
  useDocumentTitle(t('auth.confirmEmailTitle'));
  const [params] = useSearchParams();
  const authenticated = useIsAuthenticated();
  const confirm = useConfirmEmail();
  const { mutate: confirmEmail } = confirm;

  const userId = params.get('userId');
  const token = params.get('token');
  const link = useMemo<ConfirmEmailInput | null>(() => (userId && token ? { userId, token } : null), [userId, token]);

  // StrictMode runs effects twice in development; the link is still posted only once.
  const postedLink = useRef<string | null>(null);
  useEffect(() => {
    if (!link) return;
    const key = `${link.userId}:${link.token}`;
    if (postedLink.current === key) return;
    postedLink.current = key;
    confirmEmail(link);
  }, [link, confirmEmail]);

  const returnUrl = params.get('returnUrl');
  const target = safeReturnUrl(returnUrl);
  const loginHref = returnUrl ? loginWithReturn(target) : paths.login;

  if (link && (confirm.isIdle || confirm.isPending)) return <PageLoader label={t('auth.confirmingEmail')} />;

  if (confirm.isError && !isConfirmationLinkRejected(confirm.error)) {
    return <ErrorState error={confirm.error} onRetry={() => confirmEmail(confirm.variables)} />;
  }

  return (
    <div>
      <h1 className="font-display text-4xl font-extrabold tracking-wide uppercase">{t('auth.confirmEmailTitle')}</h1>

      {!link || confirm.isError ? (
        <RequestNewLink returnUrl={returnUrl ? target : undefined} loginHref={authenticated ? null : loginHref} />
      ) : (
        <div className="mt-6 space-y-4">
          <AuthNotice icon={<BadgeCheck />} title={t('auth.emailConfirmedTitle')}>
            {authenticated ? t('auth.emailConfirmedSignedInText') : t('auth.emailConfirmedText')}
          </AuthNotice>
          {authenticated ? (
            <ButtonLink to={target} size="lg" className="w-full">
              <ArrowRight /> {t('auth.continue')}
            </ButtonLink>
          ) : (
            <ButtonLink to={loginHref} size="lg" className="w-full">
              <LogIn /> {t('auth.signIn')}
            </ButtonLink>
          )}
        </div>
      )}
    </div>
  );
}
