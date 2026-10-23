import { SQUAD_FORGE, api } from '@/shared/api/http';
import type { ListResult, PagedRequest, PagedResult } from '@/shared/api/types';
import type {
  BoardApplication,
  BoardApplyInput,
  BoardListing,
  BoardListingCreateInput,
  BoardPreferences,
} from './types';

const board = `${SQUAD_FORGE}/board`;
const listings = `${board}/listings`;
const teamListings = (teamId: string) => `${SQUAD_FORGE}/teams/${teamId}/board/listings`;

export const boardApi = {
  preferences: () => api.get<BoardPreferences>(`${board}/preferences`),
  updatePreferences: (input: BoardPreferences) => api.put<BoardPreferences>(`${board}/preferences`, input),

  /** Open listings in the caller's city, soonest game first; refused (Board:006) unless they follow the board. */
  feed: (input: PagedRequest) => api.get<PagedResult<BoardListing>>(listings, input),
  get: (listingId: string) => api.get<BoardListing>(`${listings}/${listingId}`),
  /** Every listing of the team, latest first; team members only. */
  teamList: (teamId: string, input: PagedRequest) =>
    api.get<PagedResult<BoardListing>>(teamListings(teamId), input),
  /** Head coach; the team needs a city (Board:001) and at most 5 listings may be open (Board:005). */
  publish: (teamId: string, input: BoardListingCreateInput) =>
    api.post<BoardListing>(teamListings(teamId), input),
  close: (listingId: string) => api.post<BoardListing>(`${listings}/${listingId}/close`),

  /** Applies, or updates the caller's application while it is pending. */
  apply: (listingId: string, input: BoardApplyInput) =>
    api.put<BoardListing>(`${listings}/${listingId}/application`, input),
  /** Takes back a pending application. */
  withdraw: (listingId: string) => api.delete(`${listings}/${listingId}/application`),
  /** Listings the caller applied to, latest application first. */
  mine: (input: PagedRequest) => api.get<PagedResult<BoardListing>>(`${board}/applications/mine`, input),

  /** Head coach: pending first, then oldest first. */
  applications: (listingId: string) =>
    api.get<ListResult<BoardApplication>>(`${listings}/${listingId}/applications`),
  /** Head coach; an earlier decision can be changed. */
  decide: (applicationId: string, accepted: boolean) =>
    api.put<BoardApplication>(`${board}/applications/${applicationId}/decision`, { accepted }),
};
