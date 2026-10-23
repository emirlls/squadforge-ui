import { ChevronRight, Crosshair, Lock } from 'lucide-react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { TeamCrest } from '@/features/teams/components/TeamCrest';
import { cn } from '@/shared/lib/cn';
import { Badge } from '@/shared/ui/Badge';
import type { BoardListing } from '../types';
import { ApplicationStatusBadge } from './ApplicationStatusBadge';
import { ListingFacts } from './ListingFacts';

/**
 * A listing: who posts it, the call, when / where / how many and, for the applicant, where their application
 * stands. With `to` the title link stretches over the card; the footer's buttons sit above it.
 */
export function BoardListingCard({
  listing,
  to,
  showTeam,
  showCity,
  showOpenState,
  muted,
  expanded,
  footer,
}: {
  listing: BoardListing;
  to?: string;
  /** The team's crest and name (lists of several teams). */
  showTeam?: boolean;
  showCity?: boolean;
  /** "Açık" as well as "Kapandı" (lists that mix both). */
  showOpenState?: boolean;
  /** Closed listings in a list of applications. */
  muted?: boolean;
  /** The whole description instead of its first lines. */
  expanded?: boolean;
  footer?: ReactNode;
}) {
  const { t } = useTranslation();
  const stateBadge = !listing.isOpen ? (
    <Badge>
      <Lock /> {t('board.closed')}
    </Badge>
  ) : (
    showOpenState && (
      <Badge tone="success">
        <span className="size-1.5 rounded-full bg-current" /> {t('board.open')}
      </Badge>
    )
  );
  const hasBadges = !!stateBadge || listing.wantedLine != null || !!listing.myApplication;

  return (
    <article
      className={cn(
        'group relative flex flex-col rounded-2xl border border-border bg-surface p-4 shadow-card transition',
        to && 'hover:border-border-strong hover:shadow-pop',
        muted && 'border-dashed bg-surface-2/50 shadow-none',
      )}
    >
      <div className="flex items-start gap-3">
        {showTeam && <TeamCrest team={listing.team} size="md" />}
        <div className="min-w-0 flex-1">
          {showTeam && (
            <p className="truncate text-xs font-semibold tracking-wide text-muted uppercase">
              {listing.team.name}
            </p>
          )}
          <h3 className={cn('font-semibold break-words', muted && 'text-muted')}>
            {to ? (
              <Link to={to} className="after:absolute after:inset-0 after:rounded-2xl">
                {listing.title}
              </Link>
            ) : (
              listing.title
            )}
          </h3>
        </div>
        {to && (
          <ChevronRight className="mt-0.5 size-5 shrink-0 text-subtle transition group-hover:translate-x-0.5 group-hover:text-primary" />
        )}
      </div>

      {hasBadges && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {stateBadge}
          {listing.wantedLine != null && (
            <Badge tone="info">
              <Crosshair /> {t(`board.wantedLine.${listing.wantedLine}`)}
            </Badge>
          )}
          {listing.myApplication && <ApplicationStatusBadge status={listing.myApplication.status} />}
        </div>
      )}

      <ListingFacts listing={listing} showCity={showCity} className="mt-3" />

      {listing.description && (
        <p
          className={cn(
            'mt-3 text-sm break-words whitespace-pre-line text-muted',
            !expanded && 'line-clamp-3',
          )}
        >
          {listing.description}
        </p>
      )}

      {footer && (
        // Pushed to the bottom, so the footers of a grid row line up.
        <div className="mt-auto pt-4">
          <div className="relative flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
            {footer}
          </div>
        </div>
      )}
    </article>
  );
}
