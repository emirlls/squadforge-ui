import { DEFAULT_PAGE_SIZE, type PagedRequest, type PagedResult } from '@/shared/api/types';
import { BoardApplicationStatus } from '@/shared/domain/enums';
import type { BadgeTone } from '@/shared/ui/Badge';
import type { BoardListing } from '../types';

/** The request of a 1-based page of listings. */
export const listingPage = (page: number): PagedRequest => ({
  skipCount: (page - 1) * DEFAULT_PAGE_SIZE,
  maxResultCount: DEFAULT_PAGE_SIZE,
});

/**
 * When the listing's game is, or, without a game time, until when it takes applications (it then runs for a fixed
 * period).
 */
export type ListingTiming = { kind: 'game' | 'openUntil'; at: string };

export const listingTiming = (listing: Pick<BoardListing, 'startsAt' | 'expiresAt'>): ListingTiming =>
  listing.startsAt ? { kind: 'game', at: listing.startsAt } : { kind: 'openUntil', at: listing.expiresAt };

const statusTones: Record<BoardApplicationStatus, BadgeTone> = {
  [BoardApplicationStatus.Pending]: 'warning',
  [BoardApplicationStatus.Accepted]: 'success',
  [BoardApplicationStatus.Rejected]: 'danger',
};

export const applicationStatusTone = (status: BoardApplicationStatus): BadgeTone => statusTones[status];

/** What the caller can do with their application on a listing card. */
export type ApplyAction = 'apply' | 'edit' | 'view';

/**
 * Applying needs an open listing of another team; the application can be changed while the listing is open and
 * the head coach has not decided, and is read-only after that.
 */
export const applyAction = (
  listing: Pick<BoardListing, 'isOpen' | 'canManage' | 'myApplication'>,
): ApplyAction | null => {
  if (listing.canManage) return null;
  const application = listing.myApplication;
  if (!application) return listing.isOpen ? 'apply' : null;
  return listing.isOpen && application.status === BoardApplicationStatus.Pending ? 'edit' : 'view';
};

/** A listing from cached list pages (e.g. to name it in a notification). */
export const findListing = (pages: (PagedResult<BoardListing> | undefined)[], listingId: string) =>
  pages.flatMap((page) => page?.items ?? []).find((listing) => listing.id === listingId);
