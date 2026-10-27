import { zodResolver } from '@hookform/resolvers/zod';
import { MailCheck, UserPlus } from 'lucide-react';
import { useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Link, useSearchParams } from 'react-router';
import { z } from 'zod';
import { paths, safeReturnUrl } from '@/shared/config/paths';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { Button } from '@/shared/ui/Button';
import { Field, FormError, Input } from '@/shared/ui/Form';
import { AuthNotice } from '../components/AuthNotice';
import { CaptchaNotice } from '../components/CaptchaNotice';
import { PasswordInput } from '../components/PasswordInput';
import { ResendConfirmationButton } from '../components/ResendConfirmationButton';
import { useCaptcha } from '../hooks/useCaptcha';
import { useRegister } from '../queries';
import { passwordSchema } from '../validation';

export default function RegisterPage() {
  const { t } = useTranslation();
  useDocumentTitle(t('auth.goToRegister'));
  const [params] = useSearchParams();
  const registerCaptcha = useCaptcha('register');
  // The confirmation mail right after sign-up needs a token of its own; solved only then, unnoticed.
  const confirmationCaptcha = useCaptcha('email-confirmation', { execution: 'execute' });
  const registerAccount = useRegister({
    getRegisterToken: registerCaptcha.getToken,
    getConfirmationToken: confirmationCaptcha.getToken,
  });

  const schema = useMemo(
    () =>
      z
        .object({
          userName: z
            .string()
            .trim()
            .min(3, t('validation.minLength', { count: 3 }))
            .max(64, t('validation.maxLength', { count: 64 })),
          emailAddress: z.email(t('validation.email')),
          password: passwordSchema(t),
          confirmPassword: z.string(),
        })
        .refine((v) => v.password === v.confirmPassword, {
          path: ['confirmPassword'],
          message: t('validation.passwordsMismatch'),
        }),
    [t],
  );
  type Values = z.infer<typeof schema>;

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { userName: '', emailAddress: '', password: '', confirmPassword: '' },
  });

  const returnUrl = params.get('returnUrl');
  const loginHref = returnUrl ? `${paths.login}?returnUrl=${encodeURIComponent(returnUrl)}` : paths.login;
  // Travels into the confirmation mail, so e.g. an invitation opens again after confirming and signing in.
  const mailReturnUrl = returnUrl ? safeReturnUrl(returnUrl) : undefined;

  if (registerAccount.isSuccess) {
    const email = registerAccount.variables.emailAddress;
    return (
      <div>
        <h1 className="font-display text-4xl font-extrabold tracking-wide uppercase">{t('auth.registeredTitle')}</h1>
        <p className="mt-1.5 text-sm text-muted">{t('auth.registeredSubtitle')}</p>

        <div className="mt-6 space-y-4">
          <AuthNotice icon={<MailCheck />} title={t('auth.confirmationSentTitle')}>
            {t('auth.confirmationSentText', { email })}
          </AuthNotice>
          <ResendConfirmationButton
            userNameOrEmail={email}
            returnUrl={mailReturnUrl}
            justSent={registerAccount.data.mailSent}
            size="lg"
            className="w-full"
          />
        </div>

        <p className="mt-6 text-center text-sm text-muted">
          {t('auth.confirmedAlready')}{' '}
          <Link to={loginHref} className="font-semibold text-primary hover:underline">
            {t('auth.goToLogin')}
          </Link>
        </p>
      </div>
    );
  }

  return (
    <div>
      <h1 className="font-display text-4xl font-extrabold tracking-wide uppercase">{t('auth.registerTitle')}</h1>
      <p className="mt-1.5 text-sm text-muted">{t('auth.registerSubtitle')}</p>

      <form
        className="mt-6 space-y-4"
        noValidate
        onSubmit={handleSubmit(({ userName, emailAddress, password }) =>
          registerAccount.mutate({ userName, emailAddress, password, returnUrl: mailReturnUrl }),
        )}
      >
        <FormError message={registerAccount.error?.message} />
        <Field label={t('auth.userName')} error={errors.userName?.message}>
          <Input autoComplete="username" autoFocus {...register('userName')} />
        </Field>
        <Field label={t('auth.email')} error={errors.emailAddress?.message}>
          <Input type="email" autoComplete="email" {...register('emailAddress')} />
        </Field>
        <Field label={t('auth.password')} error={errors.password?.message} hint={t('auth.passwordHint')}>
          <PasswordInput autoComplete="new-password" {...register('password')} />
        </Field>
        <Field label={t('auth.confirmPassword')} error={errors.confirmPassword?.message}>
          <PasswordInput autoComplete="new-password" {...register('confirmPassword')} />
        </Field>
        {registerCaptcha.widget}
        {confirmationCaptcha.widget}
        <Button type="submit" size="lg" className="w-full" loading={registerAccount.isPending}>
          {!registerAccount.isPending && <UserPlus />}
          {registerCaptcha.verifying
            ? t('captcha.verifying')
            : registerAccount.isPending
              ? t('auth.creatingAccount')
              : t('auth.createAccount')}
        </Button>
      </form>
      <CaptchaNotice className="mt-3" />

      <p className="mt-6 text-center text-sm text-muted">
        {t('auth.haveAccount')}{' '}
        <Link to={loginHref} className="font-semibold text-primary hover:underline">
          {t('auth.goToLogin')}
        </Link>
      </p>
    </div>
  );
}
