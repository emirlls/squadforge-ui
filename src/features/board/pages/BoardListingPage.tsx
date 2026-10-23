import { ArrowLeft, Inbox, ShieldAlert } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router';
import { Can } from '@/features/auth/components/Can';
import { useTeamContext } from '@/features/teams/context';
import { paths } from '@/shared/config/paths';
import { BoardPermissions } from '@/shared/domain/permissions';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { ButtonLink } from '@/shared/ui/Button';
import { EmptyState, ErrorState, SectionTitle, Skeleton } from '@/shared/ui/States';
import { ApplicationCard } from '../components/ApplicationCard';
import { BoardListingCard } from '../components/BoardListingCard';
import { ApplicationCounts, CloseListingButton } from '../components/ListingActions';
import { useBoardApplications, useBoardListing } from '../queries';
import type { BoardListing } from '../types';

function Applications({ listing }: { listing: BoardListing }) {
  const { t } = useTranslation();
  const applications = useBoardApplications(listing.id);

  return (
    <section aria-labelledby="board-applications">
      <SectionTitle>
        <span id="board-applications">{t('board.applications.title')}</span>
      </SectionTitle>
      {applications.isPending ? (
        <div className="space-y-3">
          <Skeleton className="h-40" />
          <Skeleton className="h-40" />
        </div>
      ) : applications.isError ? (
        <ErrorState error={applications.error} onRetry={() => applications.refetch()} />
      ) : applications.data.items.length === 0 ? (
        <EmptyState
          icon={<Inbox />}
          title={t('board.applications.empty')}
          description={t(listing.isOpen ? 'board.applications.emptyOpen' : 'board.applications.emptyClosed')}
        />
      ) : (
        <div className="space-y-3">
          {applications.data.items.map((application) => (
            <ApplicationCard key={application.id} listing={listing} application={application} />
          ))}
        </div>
      )}
    </section>
  );
}

function ListingView({ listing }: { listing: BoardListing }) {
  const { t } = useTranslation();
  const { team } = useTeamContext();
  useDocumentTitle(listing.title);

  return (
    <div className="space-y-6">
      <div>
        <ButtonLink to={paths.teamBoard(team.id)} variant="ghost" size="sm" className="-ml-2 mb-3">
          <ArrowLeft /> {t('board.team.title')}
        </ButtonLink>
        <BoardListingCard
          listing={listing}
          showOpenState
          expanded
          footer={
            listing.canManage && (
              <>
                <ApplicationCounts listing={listing} />
                {listing.isOpen && (
                  <Can permission={BoardPermissions.Manage}>
                    <CloseListingButton listing={listing} />
                  </Can>
                )}
              </>
            )
          }
        />
      </div>

      {listing.canManage ? (
        <Applications listing={listing} />
      ) : (
        <EmptyState
          icon={<ShieldAlert />}
          title={t('board.applications.coachOnlyTitle')}
          description={t('board.applications.coachOnly')}
        />
      )}
    </div>
  );
}

/** `/teams/:teamId/board/:listingId`: a listing and, for its head coach, the applications to decide on. */
export default function BoardListingPage() {
  const { listingId = '' } = useParams();
  const listing = useBoardListing(listingId);

  if (listing.isPending) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-44" />
        <Skeleton className="h-40" />
        <Skeleton className="h-40" />
      </div>
    );
  }
  if (listing.isError) return <ErrorState error={listing.error} onRetry={() => listing.refetch()} />;
  return <ListingView listing={listing.data} />;
}
