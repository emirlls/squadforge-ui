import { Check, Copy, MessageCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useCopyToClipboard } from '@/shared/hooks/useCopyToClipboard';
import { shareLinks } from '@/shared/lib/links';
import { cn } from '@/shared/lib/cn';
import { Button } from './Button';

/** A shareable link with copy, native share and WhatsApp buttons. */
export const CopyField = ({ value, shareText, className }: { value: string; shareText?: string; className?: string }) => {
  const { t } = useTranslation();
  const { copy, copied } = useCopyToClipboard();
  const canNativeShare = typeof navigator !== 'undefined' && 'share' in navigator;
  const text = shareText ?? value;

  return (
    <div className={cn('flex flex-col gap-2 sm:flex-row', className)}>
      <div className="flex min-w-0 flex-1 items-center rounded-xl border border-border bg-surface-2 pr-1 pl-3.5">
        <input
          readOnly
          value={value}
          onFocus={(e) => e.currentTarget.select()}
          className="h-10 min-w-0 flex-1 bg-transparent font-mono text-xs text-muted outline-none"
          aria-label={t('common.copy')}
        />
        <Button size="sm" variant={copied ? 'primary' : 'ghost'} onClick={() => copy(value)}>
          {copied ? <Check /> : <Copy />}
          {copied ? t('common.copied') : t('common.copy')}
        </Button>
      </div>
      <div className="flex gap-2">
        <a
          href={shareLinks.whatsApp(text)}
          target="_blank"
          rel="noreferrer"
          className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-xl bg-[#25d366] px-4 text-sm font-medium text-[#06240f] transition hover:brightness-105 sm:flex-none"
        >
          <MessageCircle className="size-4" /> WhatsApp
        </a>
        {canNativeShare && (
          <Button
            variant="secondary"
            onClick={() => navigator.share({ text, url: value }).catch(() => undefined)}
            className="flex-1 sm:flex-none"
          >
            {t('common.share')}
          </Button>
        )}
      </div>
    </div>
  );
};
