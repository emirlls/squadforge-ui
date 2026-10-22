import { zodResolver } from '@hookform/resolvers/zod';
import { Info, LogIn, MailWarning } from 'lucide-react';
import { useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Link, useSearchParams } from 'react-router';
import { z } from 'zod';
import { useSessionStore } from '@/shared/auth/sessionStore';
import { paths, safeReturnUrl } from '@/shared/config/paths';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { Button } from '@/shared/ui/Button';
import { Field, FormError, Input } from '@/shared/ui/Form';
import { AuthNotice } from '../components/AuthNotice';
import { PasswordInput } from '../components/PasswordInput';
import { ResendConfirmationButton } from '../components/ResendConfirmationButton';
import { classifyLoginError } from '../model/accountErrors';
import { useLogin } from '../queries';

export default function LoginPage() {
  const { t } = useTranslation();
  useDocumentTitle(t('auth.signIn'));
  const [params] = useSearchParams();
  const login = useLogin();
  const endReason = useSessionStore((s) => s.endReason);
  const clearEndReason = useSessionStore((s) => s.clearEndReason);

  useEffect(() => () => clearEndReason(), [clearEndReason]);

  const schema = useMemo(
    () =>
      z.object({
        userName: z.string().trim().min(1, t('validation.required')),
        password: z.string().min(1, t('validation.required')),
      }),
    [t],
  );
  type Values = z.infer<typeof schema>;

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { userName: '', password: '' } });

  const returnUrl = params.get('returnUrl');
  const registerHref = returnUrl ? `${paths.register}?returnUrl=${encodeURIComponent(returnUrl)}` : paths.register;
  const forgotHref = returnUrl
    ? `${paths.forgotPassword}?returnUrl=${encodeURIComponent(returnUrl)}`
    : paths.forgotPassword;

  // OpenIddict's descriptions are not localized by the API; reasons without a text of their own (locked out,
  // not allowed) keep the server's text.
  const failure = login.error ? classifyLoginError(login.error) : null;
  const errorMessage =
    failure?.kind === 'invalidCredentials'
      ? t('auth.invalidCredentials')
      : failure?.kind === 'other'
        ? login.error?.message
        : null;

  return (
    <div>
      <h1 className="font-display text-4xl font-extrabold tracking-wide uppercase">{t('auth.loginTitle')}</h1>
      <p className="mt-1.5 text-sm text-muted">{t('auth.loginSubtitle')}</p>

      {endReason === 'expired' && (
        <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-warning/30 bg-warning-soft px-3.5 py-2.5 text-sm text-warning">
          <Info className="mt-0.5 size-4 shrink-0" />
          {t('auth.sessionExpired')}
        </div>
      )}

      <form
        className="mt-6 space-y-4"
        noValidate
        onSubmit={handleSubmit((values) => {
          clearEndReason();
          login.mutate(values);
        })}
      >
        <FormError message={errorMessage} />
        {failure?.kind === 'emailNotConfirmed' && (
          <AuthNotice tone="warning" role="alert" icon={<MailWarning />} title={t('auth.emailNotConfirmedTitle')}>
            <p>{t('auth.emailNotConfirmedText')}</p>
            <ResendConfirmationButton
              userNameOrEmail={failure.email ?? login.variables?.userName ?? ''}
              returnUrl={returnUrl ? safeReturnUrl(returnUrl) : undefined}
              size="sm"
              className="mt-3"
            />
          </AuthNotice>
        )}
        <Field label={t('auth.userNameOrEmail')} error={errors.userName?.message}>
          <Input autoComplete="username" autoFocus {...register('userName')} />
        </Field>
        <Field label={t('auth.password')} error={errors.password?.message}>
          <PasswordInput autoComplete="current-password" {...register('password')} />
        </Field>
        <div className="-mt-2 text-right">
          <Link to={forgotHref} className="text-sm font-medium text-primary hover:underline">
            {t('auth.forgotPassword')}
          </Link>
        </div>
        <Button type="submit" size="lg" className="w-full" loading={login.isPending}>
          {!login.isPending && <LogIn />}
          {login.isPending ? t('auth.signingIn') : t('auth.signIn')}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted">
        {t('auth.noAccount')}{' '}
        <Link to={registerHref} className="font-semibold text-primary hover:underline">
          {t('auth.goToRegister')}
        </Link>
      </p>
    </div>
  );
}
