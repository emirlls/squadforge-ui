import { useTranslation } from 'react-i18next';
import { cn } from '@/shared/lib/cn';
import { useCaptchaSiteKey } from '../queries';

const CLOUDFLARE_PRIVACY_POLICY = 'https://www.cloudflare.com/privacypolicy/';

/** Under a form protected by Turnstile, which visitors usually never see; nothing while the check is off. */
export function CaptchaNotice({ className }: { className?: string }) {
  const { t } = useTranslation();
  const siteKey = useCaptchaSiteKey();
  if (!siteKey) return null;

  return (
    <p className={cn('text-center text-xs text-muted', className)}>
      {t('captcha.notice')}{' '}
      <a
        href={CLOUDFLARE_PRIVACY_POLICY}
        target="_blank"
        rel="noreferrer"
        className="underline underline-offset-2 hover:text-foreground"
      >
        {t('captcha.privacyPolicy')}
      </a>
    </p>
  );
}
