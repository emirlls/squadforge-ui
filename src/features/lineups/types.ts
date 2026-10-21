import type { MatchFormat, PlayerPosition } from '@/shared/domain/enums';

export interface LineupSlot {
  slotIndex: number;
  position: PlayerPosition;
  positionCode: string;
  x: number;
  y: number;
  teamMemberId: string | null;
  displayName: string | null;
  shirtNumber: number | null;
  /** The player's rating for this position. */
  rating: number | null;
}

export interface LineupSubstitute {
  order: number;
  teamMemberId: string;
  displayName: string;
  shirtNumber: number | null;
  overallRating: number;
}

export interface Lineup {
  id: string;
  teamId: string;
  name: string;
  formationCode: string;
  format: MatchFormat;
  captainMemberId: string | null;
  notes: string | null;
  isComplete: boolean;
  teamStrength: number;
  slots: LineupSlot[];
  substitutes: LineupSubstitute[];
  lastModificationTime: string | null;
}

export interface LineupSummary {
  id: string;
  name: string;
  formationCode: string;
  format: MatchFormat;
  isComplete: boolean;
  creationTime: string;
  lastModificationTime: string | null;
}

export interface LineupCreateInput {
  name: string;
  formationCode: string;
}

export interface LineupUpdateInput {
  name: string;
  notes: string | null;
  formationCode: string;
  slots: { slotIndex: number; teamMemberId: string | null }[];
  substituteMemberIds: string[];
  captainMemberId: string | null;
}

export interface LineupSuggestionRequest {
  formationCode: string;
  availableMemberIds: string[] | null;
}

export interface LineupSuggestion {
  formationCode: string;
  teamStrength: number;
  slots: LineupSlot[];
  substitutes: LineupSubstitute[];
}
