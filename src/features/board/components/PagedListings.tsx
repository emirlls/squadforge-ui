import type { UseQueryResult } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import type { ApiError } from '@/shared/api/errors';
import { DEFAULT_PAGE_SIZE, type PagedResult } from '@/shared/api/types';
import { Pagination } from '@/shared/ui/Pagination';
import { ErrorState, Skeleton } from '@/shared/ui/States';
import type { BoardListing } from '../types';

/** A page of listings in two columns on large screens, with its loading, error and empty states. */
export function PagedListings({
  listings,
  page,
  onPageChange,
  empty,
  children,
}: {
  listings: UseQueryResult<PagedResult<BoardListing>, ApiError>;
  page: number;
  onPageChange: (page: number) => void;
  empty: ReactNode;
  children: (listing: BoardListing) => ReactNode;
}) {
  if (listings.isPending) {
    return (
      <div className="grid gap-3 lg:grid-cols-2">
        <Skeleton className="h-48" />
        <Skeleton className="h-48" />
      </div>
    );
  }
  if (listings.isError) return <ErrorState error={listings.error} onRetry={() => listings.refetch()} />;
  if (listings.data.items.length === 0) return empty;

  return (
    <>
      <div className="grid gap-3 lg:grid-cols-2">{listings.data.items.map(children)}</div>
      <Pagination
        page={page}
        pageSize={DEFAULT_PAGE_SIZE}
        totalCount={listings.data.totalCount}
        onPageChange={onPageChange}
      />
    </>
  );
}
