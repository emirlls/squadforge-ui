import { getPositionLine, type PlayerPosition } from '@/shared/domain/enums';
import type { Formation } from '@/features/lookups/types';
import type { Lineup, LineupSuggestion, LineupUpdateInput } from '../types';

/**
 * Editable state of a lineup. All operations are pure: they return a new draft and keep the invariants the API
 * enforces (a player appears once, the captain is a starter, at most MAX_SUBSTITUTES substitutes).
 */
export interface DraftSlot {
  slotIndex: number;
  position: PlayerPosition;
  positionCode: string;
  x: number;
  y: number;
  memberId: string | null;
}

export interface LineupDraft {
  name: string;
  notes: string | null;
  formationCode: string;
  slots: DraftSlot[];
  substituteIds: string[];
  captainId: string | null;
}

/** LineupConstants.MaxSubstitutes */
export const MAX_SUBSTITUTES = 12;

export type MemberLocation =
  | { kind: 'slot'; slotIndex: number }
  | { kind: 'substitute'; index: number }
  | { kind: 'bench' };

export const fromLineup = (lineup: Lineup): LineupDraft => ({
  name: lineup.name,
  notes: lineup.notes,
  formationCode: lineup.formationCode,
  slots: [...lineup.slots]
    .sort((a, b) => a.slotIndex - b.slotIndex)
    .map((slot) => ({
      slotIndex: slot.slotIndex,
      position: slot.position,
      positionCode: slot.positionCode,
      x: slot.x,
      y: slot.y,
      memberId: slot.teamMemberId,
    })),
  substituteIds: [...lineup.substitutes].sort((a, b) => a.order - b.order).map((s) => s.teamMemberId),
  captainId: lineup.captainMemberId,
});

export const toUpdateInput = (draft: LineupDraft): LineupUpdateInput => ({
  name: draft.name,
  notes: draft.notes,
  formationCode: draft.formationCode,
  slots: draft.slots.map((slot) => ({ slotIndex: slot.slotIndex, teamMemberId: slot.memberId })),
  substituteMemberIds: draft.substituteIds,
  captainMemberId: draft.captainId,
});

export const locate = (draft: LineupDraft, memberId: string): MemberLocation => {
  const slot = draft.slots.find((s) => s.memberId === memberId);
  if (slot) return { kind: 'slot', slotIndex: slot.slotIndex };
  const index = draft.substituteIds.indexOf(memberId);
  if (index >= 0) return { kind: 'substitute', index };
  return { kind: 'bench' };
};

export const isStarter = (draft: LineupDraft, memberId: string) => draft.slots.some((s) => s.memberId === memberId);

/** The captain must be on the pitch; drop the armband otherwise. */
const keepCaptainValid = (draft: LineupDraft): LineupDraft =>
  draft.captainId && !isStarter(draft, draft.captainId) ? { ...draft, captainId: null } : draft;

/**
 * Puts a player in a slot. A player already on the pitch swaps places with the occupant; a substitute swaps with
 * the occupant on the bench; a player from outside the squad sends the occupant out.
 */
export const placeInSlot = (draft: LineupDraft, memberId: string, slotIndex: number): LineupDraft => {
  const target = draft.slots.find((s) => s.slotIndex === slotIndex);
  if (!target || target.memberId === memberId) return draft;

  const from = locate(draft, memberId);
  const displaced = target.memberId;

  const slots = draft.slots.map((slot) => {
    if (slot.slotIndex === slotIndex) return { ...slot, memberId };
    if (from.kind === 'slot' && slot.slotIndex === from.slotIndex) return { ...slot, memberId: displaced };
    return slot;
  });

  const substituteIds =
    from.kind === 'substitute'
      ? draft.substituteIds.flatMap((id) => (id === memberId ? (displaced ? [displaced] : []) : [id]))
      : draft.substituteIds;

  return keepCaptainValid({ ...draft, slots, substituteIds });
};

export const clearSlot = (draft: LineupDraft, slotIndex: number): LineupDraft =>
  keepCaptainValid({
    ...draft,
    slots: draft.slots.map((slot) => (slot.slotIndex === slotIndex ? { ...slot, memberId: null } : slot)),
  });

/** Takes the player out of the lineup entirely (neither starter nor substitute). */
export const moveToBench = (draft: LineupDraft, memberId: string): LineupDraft =>
  keepCaptainValid({
    ...draft,
    slots: draft.slots.map((slot) => (slot.memberId === memberId ? { ...slot, memberId: null } : slot)),
    substituteIds: draft.substituteIds.filter((id) => id !== memberId),
  });

export const addSubstitute = (draft: LineupDraft, memberId: string, index?: number): LineupDraft => {
  if (draft.substituteIds.includes(memberId)) return draft;
  if (draft.substituteIds.length >= MAX_SUBSTITUTES) return draft;
  const without = moveToBench(draft, memberId);
  const substituteIds = [...without.substituteIds];
  substituteIds.splice(Math.min(index ?? substituteIds.length, substituteIds.length), 0, memberId);
  return { ...without, substituteIds };
};

export const moveSubstitute = (draft: LineupDraft, memberId: string, delta: -1 | 1): LineupDraft => {
  const index = draft.substituteIds.indexOf(memberId);
  const next = index + delta;
  if (index < 0 || next < 0 || next >= draft.substituteIds.length) return draft;
  const substituteIds = [...draft.substituteIds];
  [substituteIds[index], substituteIds[next]] = [substituteIds[next]!, substituteIds[index]!];
  return { ...draft, substituteIds };
};

export const setCaptain = (draft: LineupDraft, memberId: string | null): LineupDraft =>
  memberId && !isStarter(draft, memberId) ? draft : { ...draft, captainId: memberId };

const distance = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y);

/**
 * Switches formation and keeps everyone on the pitch: each starter moves to the closest new slot of the same line
 * (goalkeeper, defence, midfield, attack), falling back to the closest free slot.
 */
export const changeFormation = (draft: LineupDraft, formation: Formation): LineupDraft => {
  if (formation.code === draft.formationCode) return draft;

  const starters = draft.slots.filter((s): s is DraftSlot & { memberId: string } => !!s.memberId);
  const slots: DraftSlot[] = [...formation.slots]
    .sort((a, b) => a.index - b.index)
    .map((s) => ({ slotIndex: s.index, position: s.position, positionCode: s.positionCode, x: s.x, y: s.y, memberId: null }));

  const pairs = starters.flatMap((starter) =>
    slots.map((slot) => ({
      starter,
      slot,
      cost:
        distance(starter, slot) + (getPositionLine(starter.position) === getPositionLine(slot.position) ? 0 : 1_000),
    })),
  );
  pairs.sort((a, b) => a.cost - b.cost);

  const placed = new Set<string>();
  for (const { starter, slot } of pairs) {
    if (placed.has(starter.memberId) || slot.memberId) continue;
    slot.memberId = starter.memberId;
    placed.add(starter.memberId);
  }

  // Starters without a slot (smaller formation) go to the bench.
  return keepCaptainValid({ ...draft, formationCode: formation.code, slots });
};

export const applySuggestion = (draft: LineupDraft, suggestion: LineupSuggestion): LineupDraft =>
  keepCaptainValid({
    ...draft,
    formationCode: suggestion.formationCode,
    slots: [...suggestion.slots]
      .sort((a, b) => a.slotIndex - b.slotIndex)
      .map((slot) => ({
        slotIndex: slot.slotIndex,
        position: slot.position,
        positionCode: slot.positionCode,
        x: slot.x,
        y: slot.y,
        memberId: slot.teamMemberId,
      })),
    substituteIds: [...suggestion.substitutes].sort((a, b) => a.order - b.order).map((s) => s.teamMemberId),
  });

const sameList = (a: string[], b: string[]) => a.length === b.length && a.every((value, i) => value === b[i]);

export const draftsEqual = (a: LineupDraft, b: LineupDraft) =>
  a.name === b.name &&
  (a.notes ?? '') === (b.notes ?? '') &&
  a.formationCode === b.formationCode &&
  a.captainId === b.captainId &&
  sameList(a.substituteIds, b.substituteIds) &&
  a.slots.length === b.slots.length &&
  a.slots.every((slot, i) => slot.slotIndex === b.slots[i]!.slotIndex && slot.memberId === b.slots[i]!.memberId);

/**
 * When the only difference is one slot getting a player from outside the lineup (or being emptied), the change can
 * go through the cheaper PUT .../slots/{index} endpoint; anything else needs the full update.
 */
export const singleSlotChange = (
  previous: LineupDraft,
  next: LineupDraft,
): { slotIndex: number; memberId: string | null } | null => {
  if (
    previous.name !== next.name ||
    (previous.notes ?? '') !== (next.notes ?? '') ||
    previous.formationCode !== next.formationCode ||
    previous.captainId !== next.captainId ||
    !sameList(previous.substituteIds, next.substituteIds) ||
    previous.slots.length !== next.slots.length
  ) {
    return null;
  }

  const changed = next.slots.filter((slot, i) => slot.memberId !== previous.slots[i]!.memberId);
  if (changed.length !== 1) return null;

  const [slot] = changed as [DraftSlot];
  if (slot.memberId && locate(previous, slot.memberId).kind !== 'bench') return null;
  return { slotIndex: slot.slotIndex, memberId: slot.memberId };
};
