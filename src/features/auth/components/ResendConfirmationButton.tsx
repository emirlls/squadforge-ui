import { MailPlus } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useCooldown } from '@/shared/hooks/useCooldown';
import { Button, type ButtonProps } from '@/shared/ui/Button';
import { useCaptcha } from '../hooks/useCaptcha';
import { useSendEmailConfirmation } from '../queries';

/** Pause between confirmation mails asked from one screen; the API also sends at most one per 2 minutes. */
export const RESEND_COOLDOWN_SECONDS = 60;

/** Asks for another confirmation mail, then stays disabled for a minute so it cannot flood the inbox. */
export function ResendConfirmationButton({
  userNameOrEmail,
  returnUrl,
  justSent = false,
  className,
  size,
  variant = 'secondary',
}: {
  userNameOrEmail: string;
  returnUrl?: string;
  /** A mail went out right before this button appeared, so it starts cooling down. */
  justSent?: boolean;
} & Pick<ButtonProps, 'className' | 'size' | 'variant'>) {
  const { t } = useTranslation();
  // Solved only once the button is pressed: most visitors who see it never ask for another mail.
  const captcha = useCaptcha('email-confirmation', { execution: 'execute' });
  const send = useSendEmailConfirmation(captcha.getToken);
  const cooldown = useCooldown(RESEND_COOLDOWN_SECONDS, justSent);

  return (
    <>
      {captcha.widget}
      <Button
        variant={variant}
        size={size}
        className={className}
        loading={send.isPending}
        disabled={cooldown.remaining > 0}
        onClick={() => send.mutate({ userNameOrEmail, returnUrl }, { onSuccess: cooldown.start })}
      >
        {!send.isPending && <MailPlus />}
        {captcha.verifying
          ? t('captcha.verifying')
          : cooldown.remaining > 0
            ? t('auth.resendConfirmationIn', { count: cooldown.remaining })
            : t('auth.resendConfirmation')}
      </Button>
    </>
  );
}
