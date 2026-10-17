import { describe, expect, it } from 'vitest';
import { PlayerPosition } from '@/shared/domain/enums';
import type { Formation } from '@/features/lookups/types';
import {
  addSubstitute,
  changeFormation,
  clearSlot,
  locate,
  MAX_SUBSTITUTES,
  moveSubstitute,
  moveToBench,
  placeInSlot,
  setCaptain,
  singleSlotChange,
  type LineupDraft,
} from './lineupDraft';

const draft = (overrides: Partial<LineupDraft> = {}): LineupDraft => ({
  name: 'Test',
  notes: null,
  formationCode: '7-2-3-1',
  slots: [
    { slotIndex: 0, position: PlayerPosition.Goalkeeper, positionCode: 'GK', x: 50, y: 6, memberId: 'gk' },
    { slotIndex: 1, position: PlayerPosition.CentreBack, positionCode: 'CB', x: 35, y: 25, memberId: 'cb1' },
    { slotIndex: 2, position: PlayerPosition.CentreBack, positionCode: 'CB', x: 65, y: 25, memberId: null },
    { slotIndex: 3, position: PlayerPosition.Striker, positionCode: 'ST', x: 50, y: 85, memberId: 'st' },
  ],
  substituteIds: ['sub1', 'sub2'],
  captainId: 'cb1',
  ...overrides,
});

describe('placeInSlot', () => {
  it('fills an empty slot with a player from outside the squad', () => {
    const next = placeInSlot(draft(), 'new', 2);
    expect(next.slots[2]!.memberId).toBe('new');
  });

  it('swaps two starters and keeps the captain on the pitch', () => {
    const next = placeInSlot(draft(), 'cb1', 3);
    expect(next.slots[3]!.memberId).toBe('cb1');
    expect(next.slots[1]!.memberId).toBe('st');
    expect(next.captainId).toBe('cb1');
  });

  it('swaps a substitute with the starter, who takes the bench spot', () => {
    const next = placeInSlot(draft(), 'sub2', 3);
    expect(next.slots[3]!.memberId).toBe('sub2');
    expect(next.substituteIds).toEqual(['sub1', 'st']);
  });

  it('drops the armband when the captain is replaced by an outsider', () => {
    const next = placeInSlot(draft(), 'new', 1);
    expect(locate(next, 'cb1').kind).toBe('bench');
    expect(next.captainId).toBeNull();
  });
});

describe('bench and substitutes', () => {
  it('clears a slot', () => {
    expect(clearSlot(draft(), 0).slots[0]!.memberId).toBeNull();
  });

  it('moves a starter to the substitutes', () => {
    const next = addSubstitute(draft(), 'st');
    expect(next.slots[3]!.memberId).toBeNull();
    expect(next.substituteIds).toEqual(['sub1', 'sub2', 'st']);
  });

  it('respects the substitute limit', () => {
    const full = draft({ substituteIds: Array.from({ length: MAX_SUBSTITUTES }, (_, i) => `s${i}`) });
    expect(addSubstitute(full, 'st')).toBe(full);
  });

  it('reorders substitutes', () => {
    expect(moveSubstitute(draft(), 'sub2', -1).substituteIds).toEqual(['sub2', 'sub1']);
    expect(moveSubstitute(draft(), 'sub1', -1).substituteIds).toEqual(['sub1', 'sub2']);
  });

  it('removes a player from the lineup', () => {
    const next = moveToBench(draft(), 'sub1');
    expect(next.substituteIds).toEqual(['sub2']);
  });
});

describe('captain', () => {
  it('only accepts starters', () => {
    expect(setCaptain(draft(), 'sub1').captainId).toBe('cb1');
    expect(setCaptain(draft(), 'st').captainId).toBe('st');
    expect(setCaptain(draft(), null).captainId).toBeNull();
  });
});

describe('changeFormation', () => {
  const formation: Formation = {
    code: '7-3-2-1',
    shape: '3-2-1',
    format: 7,
    slots: [
      { index: 0, position: PlayerPosition.Goalkeeper, positionCode: 'GK', x: 50, y: 6 },
      { index: 1, position: PlayerPosition.CentreBack, positionCode: 'CB', x: 50, y: 25 },
      { index: 2, position: PlayerPosition.CentralMidfielder, positionCode: 'CM', x: 50, y: 55 },
      { index: 3, position: PlayerPosition.CentreForward, positionCode: 'CF', x: 50, y: 80 },
    ],
  };

  it('keeps players in their line', () => {
    const next = changeFormation(draft(), formation);
    expect(next.formationCode).toBe('7-3-2-1');
    expect(next.slots.find((s) => s.position === PlayerPosition.Goalkeeper)!.memberId).toBe('gk');
    expect(next.slots.find((s) => s.position === PlayerPosition.CentreBack)!.memberId).toBe('cb1');
    expect(next.slots.find((s) => s.position === PlayerPosition.CentreForward)!.memberId).toBe('st');
  });
});

describe('singleSlotChange', () => {
  it('detects a player brought in from outside the lineup', () => {
    const before = draft();
    expect(singleSlotChange(before, placeInSlot(before, 'new', 2))).toEqual({ slotIndex: 2, memberId: 'new' });
  });

  it('detects an emptied slot', () => {
    const before = draft();
    expect(singleSlotChange(before, clearSlot(before, 3))).toEqual({ slotIndex: 3, memberId: null });
  });

  it('needs a full update for swaps and substitute moves', () => {
    const before = draft();
    expect(singleSlotChange(before, placeInSlot(before, 'gk', 3))).toBeNull();
    expect(singleSlotChange(before, placeInSlot(before, 'sub1', 2))).toBeNull();
    expect(singleSlotChange(before, placeInSlot(before, 'new', 1))).toBeNull(); // captain changes too
  });
});
