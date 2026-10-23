import { MapPin, Megaphone, Settings } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Can } from '@/features/auth/components/Can';
import { usePermissions } from '@/features/auth/queries';
import { useTeamContext } from '@/features/teams/context';
import { paths } from '@/shared/config/paths';
import { BoardPermissions } from '@/shared/domain/permissions';
import { ButtonLink } from '@/shared/ui/Button';
import { EmptyState, SectionTitle } from '@/shared/ui/States';
import { BoardListingCard } from '../components/BoardListingCard';
import { CreateListingDialog } from '../components/CreateListingDialog';
import { ApplicationCounts, CloseListingButton } from '../components/ListingActions';
import { PagedListings } from '../components/PagedListings';
import { listingPage } from '../model/listing';
import { useTeamBoardListings } from '../queries';
import type { BoardListing } from '../types';

/** Listings are shown in the team's city, so the head coach picks one in the team settings first. */
function TeamCityNotice({ teamId }: { teamId: string }) {
  const { t } = useTranslation();
  return (
    <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-warning/30 bg-warning-soft px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
      <p className="flex items-start gap-2 text-sm text-foreground">
        <MapPin className="mt-0.5 size-4 shrink-0 text-warning" /> {t('board.team.noCity')}
      </p>
      <ButtonLink
        to={paths.teamSettings(teamId)}
        variant="secondary"
        size="sm"
        className="self-start sm:self-auto"
      >
        <Settings /> {t('board.team.goToSettings')}
      </ButtonLink>
    </div>
  );
}

function CoachFooter({ listing }: { listing: BoardListing }) {
  return (
    <>
      <ApplicationCounts listing={listing} />
      {listing.isOpen && (
        <Can permission={BoardPermissions.Manage}>
          <CloseListingButton listing={listing} />
        </Can>
      )}
    </>
  );
}

/**
 * The team's "İlanlar" tab: every listing of the team, latest first. The head coach publishes and closes them and
 * opens one to see its applications.
 */
export default function TeamBoardPage() {
  const { t } = useTranslation();
  const { team, isHeadCoach } = useTeamContext();
  const { has } = usePermissions();
  const [page, setPage] = useState(1);
  const listings = useTeamBoardListings(team.id, listingPage(page));

  const canPublish = isHeadCoach && has(BoardPermissions.Manage);
  const needsCity = canPublish && team.cityCode == null;
  const createButton = canPublish && !needsCity ? <CreateListingDialog team={team} /> : null;

  return (
    <div>
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <SectionTitle>{t('board.team.title')}</SectionTitle>
          <p className="-mt-2 text-sm text-muted">{t('board.team.subtitle')}</p>
        </div>
        {createButton}
      </div>

      {needsCity && <TeamCityNotice teamId={team.id} />}

      <PagedListings
        listings={listings}
        page={page}
        onPageChange={setPage}
        empty={
          <EmptyState
            icon={<Megaphone />}
            title={t('board.team.empty')}
            description={canPublish ? t('board.team.emptyCoach') : undefined}
            action={createButton}
          />
        }
      >
        {(listing) => (
          <BoardListingCard
            key={listing.id}
            listing={listing}
            to={listing.canManage ? paths.teamBoardListing(team.id, listing.id) : undefined}
            showOpenState
            muted={!listing.isOpen}
            footer={listing.canManage ? <CoachFooter listing={listing} /> : undefined}
          />
        )}
      </PagedListings>
    </div>
  );
}
