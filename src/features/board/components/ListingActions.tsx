import { Inbox, Lock, Undo2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/shared/ui/Button';
import { useConfirm } from '@/shared/ui/ConfirmDialog';
import { useCloseBoardListing, useWithdrawBoardApplication } from '../queries';
import type { BoardListing } from '../types';

/** Head coach: "3 başvuru · 1 bekliyor"; nothing for everyone else (the API sends no counts to them). */
export function ApplicationCounts({ listing }: { listing: BoardListing }) {
  const { t } = useTranslation();
  if (listing.applicationCount == null) return null;
  const pending = listing.pendingApplicationCount ?? 0;

  return (
    <span className="inline-flex items-center gap-1.5 text-sm text-muted [&_svg]:size-4">
      <Inbox /> {t('board.applicationCount', { count: listing.applicationCount })}
      {pending > 0 && (
        <>
          {' · '}
          <span className="font-medium text-warning">{t('board.pendingCount', { count: pending })}</span>
        </>
      )}
    </span>
  );
}

/** Head coach: takes the listing off the board early; its applications stay. */
export function CloseListingButton({ listing }: { listing: BoardListing }) {
  const { t } = useTranslation();
  const confirm = useConfirm();
  const close = useCloseBoardListing(listing.id);

  return (
    <Button
      variant="danger-ghost"
      size="sm"
      loading={close.isPending}
      onClick={async () => {
        if (
          await confirm({
            title: t('board.closeTitle'),
            description: t('board.closeText'),
            confirmLabel: t('board.close'),
            tone: 'danger',
          })
        )
          close.mutate();
      }}
    >
      <Lock /> {t('board.close')}
    </Button>
  );
}

/** Applicant: takes back an application the head coach has not decided on. */
export function WithdrawApplicationButton({ listing }: { listing: BoardListing }) {
  const { t } = useTranslation();
  const confirm = useConfirm();
  const withdraw = useWithdrawBoardApplication(listing.id);

  return (
    <Button
      variant="danger-ghost"
      size="sm"
      loading={withdraw.isPending}
      onClick={async () => {
        if (
          await confirm({
            title: t('board.mine.withdrawTitle'),
            description: t('board.mine.withdrawText', { title: listing.title }),
            confirmLabel: t('board.mine.withdraw'),
            tone: 'danger',
          })
        )
          withdraw.mutate();
      }}
    >
      <Undo2 /> {t('board.mine.withdraw')}
    </Button>
  );
}
