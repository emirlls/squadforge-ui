import { useQueryClient } from '@tanstack/react-query';
import { createElement, useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ApiError } from '@/shared/api/errors';
import { useTheme } from '@/shared/hooks/useTheme';
import { currentLanguage } from '@/shared/i18n';
import { captchaSiteKey, type CaptchaAction, type GetCaptchaToken } from '../model/captcha';
import { CaptchaError, loadTurnstile, TurnstileWidget, type TurnstileExecution } from '../model/turnstile';
import { applicationConfigurationQuery, useCaptchaSiteKey, useIsAuthenticated } from '../queries';

/** Script load and challenge together; also the time a visitor has for an interactive challenge. */
const TOKEN_TIMEOUT_MS = 30_000;

/**
 * Cloudflare Turnstile for one kind of protected request. Place `widget` in the form: it stays invisible unless
 * Cloudflare wants an interaction, and renders nothing while the check is off. `getToken` gives every request a
 * fresh token (null while the check is off) and `verifying` is true while it waits for one.
 *
 * `execution: 'execute'` solves the challenge only when a token is asked for, for requests most visitors never make.
 */
export const useCaptcha = (
  action: CaptchaAction,
  { execution = 'render' }: { execution?: TurnstileExecution } = {},
) => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const authenticated = useIsAuthenticated();
  const siteKey = useCaptchaSiteKey();
  const { theme } = useTheme();
  const language = currentLanguage();
  const [turnstile] = useState(
    () => new TurnstileWidget({ action, execution, timeoutMs: TOKEN_TIMEOUT_MS, load: loadTurnstile }),
  );
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  const [verifying, setVerifying] = useState(false);

  useEffect(() => {
    if (!container || !siteKey) return;
    turnstile.attach({ container, siteKey, theme, language });
    return () => turnstile.detach();
  }, [turnstile, container, siteKey, theme, language]);

  const getToken = useCallback<GetCaptchaToken>(async () => {
    // A submit right after the page opened may come before the configuration that says whether the check is on.
    const configuration = await queryClient.ensureQueryData(applicationConfigurationQuery(authenticated));
    if (!captchaSiteKey(configuration)) return null;

    setVerifying(true);
    try {
      return await turnstile.getToken();
    } catch (error) {
      if (!(error instanceof CaptchaError)) throw error;
      throw new ApiError({ message: t(`captcha.${error.reason}`), kind: 'unknown' });
    } finally {
      setVerifying(false);
    }
  }, [queryClient, authenticated, turnstile, t]);

  return { widget: siteKey ? createElement('div', { ref: setContainer }) : null, getToken, verifying };
};
