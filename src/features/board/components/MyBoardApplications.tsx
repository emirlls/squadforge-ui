import { Send } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Can } from '@/features/auth/components/Can';
import { BoardApplicationStatus } from '@/shared/domain/enums';
import { BoardPermissions } from '@/shared/domain/permissions';
import { formatDateTime, formatRelative } from '@/shared/lib/datetime';
import { EmptyState } from '@/shared/ui/States';
import { listingPage } from '../model/listing';
import { useMyBoardApplications } from '../queries';
import type { BoardListing } from '../types';
import { ApplyDialog } from './ApplyDialog';
import { BoardListingCard } from './BoardListingCard';
import { WithdrawApplicationButton } from './ListingActions';
import { PagedListings } from './PagedListings';

function ApplicationFooter({ listing }: { listing: BoardListing }) {
  const { t } = useTranslation();
  const application = listing.myApplication;
  if (!application) return null;
  const pending = application.status === BoardApplicationStatus.Pending;

  return (
    <>
      <span className="text-xs text-muted">
        {application.decidedAt
          ? t('board.mine.decidedAt', { when: formatDateTime(application.decidedAt) })
          : t('board.appliedAt', { when: formatRelative(application.creationTime) })}
      </span>
      <div className="flex flex-wrap gap-2">
        {pending && (
          <Can permission={BoardPermissions.Apply}>
            <WithdrawApplicationButton listing={listing} />
          </Can>
        )}
        <ApplyDialog listing={listing} />
      </div>
    </>
  );
}

/** "Başvurularım": every listing the user applied to, latest application first; closed ones are muted. */
export function MyBoardApplications() {
  const { t } = useTranslation();
  const [page, setPage] = useState(1);
  const mine = useMyBoardApplications(listingPage(page));

  return (
    <PagedListings
      listings={mine}
      page={page}
      onPageChange={setPage}
      empty={
        <EmptyState icon={<Send />} title={t('board.mine.empty')} description={t('board.mine.emptyText')} />
      }
    >
      {(listing) => (
        <BoardListingCard
          key={listing.id}
          listing={listing}
          showTeam
          showCity
          muted={!listing.isOpen}
          footer={<ApplicationFooter listing={listing} />}
        />
      )}
    </PagedListings>
  );
}
