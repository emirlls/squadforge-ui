import { zodResolver } from '@hookform/resolvers/zod';
import { MailCheck, Send } from 'lucide-react';
import { useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Link, useSearchParams } from 'react-router';
import { z } from 'zod';
import { loginWithReturn, paths, safeReturnUrl } from '@/shared/config/paths';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { Button } from '@/shared/ui/Button';
import { Field, FormError, Input } from '@/shared/ui/Form';
import { CaptchaNotice } from '../components/CaptchaNotice';
import { useCaptcha } from '../hooks/useCaptcha';
import { useSendPasswordResetCode } from '../queries';

export default function ForgotPasswordPage() {
  const { t } = useTranslation();
  useDocumentTitle(t('auth.forgotTitle'));
  const [params] = useSearchParams();
  const captcha = useCaptcha('password-reset');
  const sendCode = useSendPasswordResetCode(captcha.getToken);

  const schema = useMemo(() => z.object({ email: z.email(t('validation.email')) }), [t]);
  type Values = z.infer<typeof schema>;

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { email: '' } });

  const returnUrl = params.get('returnUrl');
  const loginHref = returnUrl ? loginWithReturn(returnUrl) : paths.login;

  return (
    <div>
      <h1 className="font-display text-4xl font-extrabold tracking-wide uppercase">{t('auth.forgotTitle')}</h1>
      <p className="mt-1.5 text-sm text-muted">{t('auth.forgotSubtitle')}</p>

      {sendCode.isSuccess ? (
        // Same answer whether or not an account exists, so the form cannot be used to probe addresses.
        <div className="mt-6 space-y-4">
          <div
            role="status"
            className="flex items-start gap-2.5 rounded-xl border border-primary/30 bg-primary-soft px-3.5 py-3 text-sm text-foreground"
          >
            <MailCheck className="mt-0.5 size-4 shrink-0 text-primary" />
            <div>
              <p className="font-semibold">{t('auth.resetLinkSentTitle')}</p>
              <p className="mt-1 text-muted">{t('auth.resetLinkSentText', { email: sendCode.variables.email })}</p>
            </div>
          </div>
          <Button variant="secondary" size="lg" className="w-full" onClick={() => sendCode.reset()}>
            {t('auth.useAnotherEmail')}
          </Button>
        </div>
      ) : (
        <>
          <form
            className="mt-6 space-y-4"
            noValidate
            onSubmit={handleSubmit(({ email }) =>
              sendCode.mutate({ email, returnUrl: returnUrl ? safeReturnUrl(returnUrl) : undefined }),
            )}
          >
            <FormError message={sendCode.error?.message} />
            <Field label={t('auth.email')} error={errors.email?.message}>
              <Input type="email" autoComplete="email" autoFocus {...register('email')} />
            </Field>
            {captcha.widget}
            <Button type="submit" size="lg" className="w-full" loading={sendCode.isPending}>
              {!sendCode.isPending && <Send />}
              {captcha.verifying
                ? t('captcha.verifying')
                : sendCode.isPending
                  ? t('auth.sendingResetLink')
                  : t('auth.sendResetLink')}
            </Button>
          </form>
          <CaptchaNotice className="mt-3" />
        </>
      )}

      <p className="mt-6 text-center text-sm text-muted">
        {t('auth.rememberedPassword')}{' '}
        <Link to={loginHref} className="font-semibold text-primary hover:underline">
          {t('auth.goToLogin')}
        </Link>
      </p>
    </div>
  );
}
