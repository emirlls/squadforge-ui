import { Megaphone } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Can } from '@/features/auth/components/Can';
import { useCities } from '@/features/lookups/queries';
import { BoardPermissions } from '@/shared/domain/permissions';
import { formatRelative } from '@/shared/lib/datetime';
import { EmptyState } from '@/shared/ui/States';
import { listingPage } from '../model/listing';
import { useBoardFeed } from '../queries';
import type { BoardListing } from '../types';
import { ApplyDialog } from './ApplyDialog';
import { BoardListingCard } from './BoardListingCard';
import { PagedListings } from './PagedListings';

function FeedFooter({ listing }: { listing: BoardListing }) {
  const { t } = useTranslation();
  const application = listing.myApplication;

  return (
    <>
      <span className="text-xs text-muted">
        {application
          ? t('board.appliedAt', { when: formatRelative(application.creationTime) })
          : t('board.publishedAt', { when: formatRelative(listing.creationTime) })}
      </span>
      <Can permission={BoardPermissions.Apply}>
        <ApplyDialog listing={listing} />
      </Can>
    </>
  );
}

/** The open listings of other teams in the user's city; only mounted while the saved preferences follow the board. */
export function BoardFeed({ cityCode }: { cityCode: number }) {
  const { t } = useTranslation();
  const { cityName } = useCities();
  const [page, setPage] = useState(1);
  const feed = useBoardFeed(listingPage(page));

  return (
    <PagedListings
      listings={feed}
      page={page}
      onPageChange={setPage}
      empty={
        <EmptyState
          icon={<Megaphone />}
          title={t('board.feed.empty', { city: cityName(cityCode) })}
          description={t('board.feed.emptyText')}
        />
      }
    >
      {(listing) => (
        <BoardListingCard
          key={listing.id}
          listing={listing}
          showTeam
          footer={<FeedFooter listing={listing} />}
        />
      )}
    </PagedListings>
  );
}
