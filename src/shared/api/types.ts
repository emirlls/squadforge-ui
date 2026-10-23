/** ABP PagedResultDto<T>. */
export interface PagedResult<T> {
  totalCount: number;
  items: T[];
}

/** ABP ListResultDto<T>. */
export interface ListResult<T> {
  items: T[];
}

/** ABP PagedResultRequestDto. */
export interface PagedRequest {
  skipCount?: number;
  maxResultCount?: number;
}

export const DEFAULT_PAGE_SIZE = 20;
