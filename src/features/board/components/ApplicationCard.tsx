import { Cake, Check, IdCard, Phone, Shirt, X } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Can } from '@/features/auth/components/Can';
import { useLabels } from '@/features/lookups/queries';
import { OverallPlayerCard } from '@/features/playerCards/components/OverallPlayerCard';
import { MemberAvatar } from '@/features/teams/components/MemberAvatar';
import { BoardApplicationStatus } from '@/shared/domain/enums';
import { BoardPermissions } from '@/shared/domain/permissions';
import { cn } from '@/shared/lib/cn';
import { formatDateTime, formatRelative } from '@/shared/lib/datetime';
import { Button } from '@/shared/ui/Button';
import { useDecideBoardApplication } from '../queries';
import type { BoardApplication, BoardListing } from '../types';
import { ApplicationStatusBadge } from './ApplicationStatusBadge';

/** Accept / reject; the button of the current decision is left out, so an earlier decision can be changed. */
function DecisionButtons({ listing, application }: { listing: BoardListing; application: BoardApplication }) {
  const { t } = useTranslation();
  const decide = useDecideBoardApplication(listing, application.id);
  const deciding = (accepted: boolean) => decide.isPending && decide.variables === accepted;

  return (
    <div className="flex flex-wrap justify-end gap-2">
      {application.status !== BoardApplicationStatus.Rejected && (
        <Button
          variant="danger-ghost"
          size="sm"
          loading={deciding(false)}
          disabled={decide.isPending}
          onClick={() => decide.mutate(false)}
        >
          <X /> {t('board.applications.reject')}
        </Button>
      )}
      {application.status !== BoardApplicationStatus.Accepted && (
        <Button
          size="sm"
          loading={deciding(true)}
          disabled={decide.isPending}
          onClick={() => decide.mutate(true)}
        >
          <Check /> {t('board.applications.accept')}
        </Button>
      )}
    </div>
  );
}

/**
 * One application as the head coach sees it: who, age, position, message, phone and, when shared, the overall
 * card (beside the details from small tablets up, behind a toggle on phones).
 */
export function ApplicationCard({
  listing,
  application,
}: {
  listing: BoardListing;
  application: BoardApplication;
}) {
  const { t } = useTranslation();
  const labels = useLabels();
  const [cardShown, setCardShown] = useState(false);
  const card = application.playerCard;

  return (
    <article className="rounded-2xl border border-border bg-surface p-4 shadow-card">
      <div className={cn('grid gap-4', card && 'sm:grid-cols-[minmax(0,1fr)_11rem]')}>
        <div className="min-w-0">
          <div className="flex items-start gap-3">
            <MemberAvatar name={application.displayName} photoUrl={application.photoUrl} size="lg" />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="min-w-0 truncate font-semibold">{application.displayName}</h3>
                <ApplicationStatusBadge status={application.status} />
              </div>
              <p className="mt-0.5 text-xs text-muted">
                <time dateTime={application.creationTime} title={formatDateTime(application.creationTime)}>
                  {t('board.applications.appliedAt', { when: formatRelative(application.creationTime) })}
                </time>
                {application.decidedAt && (
                  <> · {t('board.applications.decidedAt', { when: formatDateTime(application.decidedAt) })}</>
                )}
              </p>
            </div>
          </div>

          <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-sm text-muted [&_svg]:size-4 [&_svg]:shrink-0">
            {application.age != null && (
              <li className="inline-flex items-center gap-1.5">
                <Cake /> {t('board.applications.age', { count: application.age })}
              </li>
            )}
            {application.position != null && (
              <li className="inline-flex items-center gap-1.5">
                <Shirt /> {labels.positionCode(application.position)} ·{' '}
                {labels.position(application.position)}
              </li>
            )}
            {application.contactPhone && (
              <li>
                <a
                  href={`tel:${application.contactPhone.replace(/[^\d+]/g, '')}`}
                  className="inline-flex items-center gap-1.5 font-medium text-primary hover:underline"
                >
                  <Phone /> {application.contactPhone}
                </a>
              </li>
            )}
          </ul>

          {application.message && (
            <p className="mt-3 rounded-xl bg-surface-2 px-3 py-2 text-sm break-words whitespace-pre-line">
              {application.message}
            </p>
          )}

          {card && (
            <Button
              variant="secondary"
              size="sm"
              className="mt-3 sm:hidden"
              aria-expanded={cardShown}
              onClick={() => setCardShown((shown) => !shown)}
            >
              <IdCard /> {t(cardShown ? 'board.applications.hideCard' : 'board.applications.showCard')}
            </Button>
          )}
        </div>

        {card && (
          <OverallPlayerCard
            card={card}
            className={cn('mx-auto max-w-[11rem] self-start', !cardShown && 'hidden sm:flex')}
          />
        )}
      </div>

      <Can permission={BoardPermissions.Manage}>
        <div className="mt-4 border-t border-border pt-3">
          <DecisionButtons listing={listing} application={application} />
        </div>
      </Can>
    </article>
  );
}
