import { zodResolver } from '@hookform/resolvers/zod';
import { KeyRound, LinkIcon, RotateCcw } from 'lucide-react';
import { useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { z } from 'zod';
import { loginWithReturn, paths } from '@/shared/config/paths';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { Button, ButtonLink } from '@/shared/ui/Button';
import { Field, FormError } from '@/shared/ui/Form';
import { PageLoader } from '@/shared/ui/Spinner';
import { EmptyState, ErrorState } from '@/shared/ui/States';
import { PasswordInput } from '../components/PasswordInput';
import { usePasswordResetTokenCheck, useResetPassword } from '../queries';
import type { PasswordResetToken } from '../types';
import { passwordSchema } from '../validation';

/** Opened from the emailed link: /reset-password?userId=…&__tenant=&resetToken=…[&returnUrl=…]. */
export default function ResetPasswordPage() {
  const { t } = useTranslation();
  useDocumentTitle(t('auth.resetTitle'));
  const [params] = useSearchParams();
  const navigate = useNavigate();

  const userId = params.get('userId');
  const resetToken = params.get('resetToken');
  const token = useMemo<PasswordResetToken | null>(
    () => (userId && resetToken ? { userId, resetToken } : null),
    [userId, resetToken],
  );
  const check = usePasswordResetTokenCheck(token);
  const resetPassword = useResetPassword();

  const schema = useMemo(
    () =>
      z
        .object({ password: passwordSchema(t), confirmPassword: z.string() })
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
  } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { password: '', confirmPassword: '' } });

  const returnUrl = params.get('returnUrl');
  const loginHref = returnUrl ? loginWithReturn(returnUrl) : paths.login;

  // A malformed or unknown userId comes back as 4xx; only network/server failures are worth a retry.
  const linkRejected = check.isError && check.error.status !== null && check.error.status < 500;

  if (token && check.isPending) return <PageLoader label={t('auth.checkingResetLink')} />;

  if (check.isError && !linkRejected) return <ErrorState error={check.error} onRetry={() => check.refetch()} />;

  if (!token || linkRejected || check.data === false) {
    return (
      <EmptyState
        icon={<LinkIcon />}
        title={t('auth.resetLinkInvalidTitle')}
        description={t('auth.resetLinkInvalidText')}
        action={
          <ButtonLink to={paths.forgotPassword}>
            <RotateCcw /> {t('auth.requestNewLink')}
          </ButtonLink>
        }
      />
    );
  }

  return (
    <div>
      <h1 className="font-display text-4xl font-extrabold tracking-wide uppercase">{t('auth.resetTitle')}</h1>
      <p className="mt-1.5 text-sm text-muted">{t('auth.resetSubtitle')}</p>

      <form
        className="mt-6 space-y-4"
        noValidate
        onSubmit={handleSubmit(({ password }) =>
          resetPassword.mutate(
            { ...token, password },
            { onSuccess: () => navigate(loginHref, { replace: true }) },
          ),
        )}
      >
        <FormError message={resetPassword.error?.message} />
        <Field label={t('profile.newPassword')} error={errors.password?.message} hint={t('auth.passwordHint')}>
          <PasswordInput autoComplete="new-password" autoFocus {...register('password')} />
        </Field>
        <Field label={t('profile.confirmNewPassword')} error={errors.confirmPassword?.message}>
          <PasswordInput autoComplete="new-password" {...register('confirmPassword')} />
        </Field>
        <Button type="submit" size="lg" className="w-full" loading={resetPassword.isPending}>
          {!resetPassword.isPending && <KeyRound />}
          {resetPassword.isPending ? t('auth.resettingPassword') : t('auth.resetPassword')}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted">
        {t('auth.rememberedPassword')}{' '}
        <Link to={loginHref} className="font-semibold text-primary hover:underline">
          {t('auth.goToLogin')}
        </Link>
      </p>
    </div>
  );
}
