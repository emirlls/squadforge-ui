import { describe, expect, it } from 'vitest';
import { DEFAULT_PAGE_SIZE } from '@/shared/api/types';
import { BoardApplicationStatus } from '@/shared/domain/enums';
import type { BoardListing, OwnBoardApplication } from '../types';
import { applicationStatusTone, applyAction, findListing, listingPage, listingTiming } from './listing';

const application = (status: BoardApplicationStatus): OwnBoardApplication => ({
  id: 'a1',
  age: null,
  position: null,
  message: null,
  contactPhone: null,
  sharesPlayerCard: true,
  status,
  creationTime: '2026-10-20T10:00:00Z',
  decidedAt: status === BoardApplicationStatus.Pending ? null : '2026-10-21T10:00:00Z',
});

const listing = (overrides: Partial<BoardListing> = {}): BoardListing => ({
  id: 'l1',
  team: { id: 't1', name: 'Doğrulama FK', shortName: null, logoUrl: null, primaryColor: null },
  cityCode: 34,
  title: 'Cumartesi 21:00, oyuncu aranıyor',
  description: null,
  location: 'Kadıköy',
  startsAt: null,
  playersNeeded: 2,
  wantedLine: null,
  expiresAt: '2026-11-06T10:00:00Z',
  isOpen: true,
  canManage: false,
  myApplication: null,
  applicationCount: null,
  pendingApplicationCount: null,
  creationTime: '2026-10-23T10:00:00Z',
  ...overrides,
});

describe('listingTiming', () => {
  it('shows the game time when there is one', () => {
    expect(
      listingTiming(listing({ startsAt: '2026-10-25T18:00:00Z', expiresAt: '2026-10-25T18:00:00Z' })),
    ).toEqual({ kind: 'game', at: '2026-10-25T18:00:00Z' });
  });

  it('shows until when the listing is open without one', () => {
    expect(listingTiming(listing())).toEqual({ kind: 'openUntil', at: '2026-11-06T10:00:00Z' });
  });
});

describe('applicationStatusTone', () => {
  it('marks pending as waiting, accepted as success and rejected as danger', () => {
    expect(applicationStatusTone(BoardApplicationStatus.Pending)).toBe('warning');
    expect(applicationStatusTone(BoardApplicationStatus.Accepted)).toBe('success');
    expect(applicationStatusTone(BoardApplicationStatus.Rejected)).toBe('danger');
  });
});

describe('applyAction', () => {
  it('offers applying to an open listing and nothing on a closed one', () => {
    expect(applyAction(listing())).toBe('apply');
    expect(applyAction(listing({ isOpen: false }))).toBeNull();
  });

  it('lets a pending application be edited while the listing is open', () => {
    expect(applyAction(listing({ myApplication: application(BoardApplicationStatus.Pending) }))).toBe('edit');
    expect(
      applyAction(listing({ isOpen: false, myApplication: application(BoardApplicationStatus.Pending) })),
    ).toBe('view');
  });

  it('shows a decided application read-only', () => {
    expect(applyAction(listing({ myApplication: application(BoardApplicationStatus.Accepted) }))).toBe(
      'view',
    );
    expect(applyAction(listing({ myApplication: application(BoardApplicationStatus.Rejected) }))).toBe(
      'view',
    );
  });

  it('offers nothing to the head coach of the listing', () => {
    expect(applyAction(listing({ canManage: true }))).toBeNull();
  });
});

describe('listingPage', () => {
  it('skips the listings of the earlier pages', () => {
    expect(listingPage(1)).toEqual({ skipCount: 0, maxResultCount: DEFAULT_PAGE_SIZE });
    expect(listingPage(3)).toEqual({ skipCount: 2 * DEFAULT_PAGE_SIZE, maxResultCount: DEFAULT_PAGE_SIZE });
  });
});

describe('findListing', () => {
  it('finds a listing on any cached page', () => {
    const pages = [undefined, { totalCount: 2, items: [listing({ id: 'a' }), listing({ id: 'b' })] }];
    expect(findListing(pages, 'b')?.id).toBe('b');
    expect(findListing(pages, 'c')).toBeUndefined();
  });
});
