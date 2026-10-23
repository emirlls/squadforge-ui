import type { MatchFormat, PlayerPosition, PositionLine } from '@/shared/domain/enums';

export interface LookupItem {
  value: number;
  name: string;
  displayName: string;
}

export interface PositionLookup {
  value: PlayerPosition;
  name: string;
  code: string;
  line: PositionLine;
  displayName: string;
}

/** One of the 81 provinces of Türkiye; the coordinates are roughly the city centre. */
export interface City {
  /** Plate code, 1-81. */
  code: number;
  name: string;
  latitude: number;
  longitude: number;
}

export interface Lookups {
  positions: PositionLookup[];
  skillAttributes: LookupItem[];
  preferredFeet: LookupItem[];
  matchFormats: LookupItem[];
  awardTypes: LookupItem[];
  /** Sorted by plate code. */
  cities: City[];
}

export interface FormationSlot {
  index: number;
  position: PlayerPosition;
  positionCode: string;
  /** 0-100, left to right. */
  x: number;
  /** 0-100, own goal line (0) to the opponent's (100). */
  y: number;
}

export interface Formation {
  code: string;
  shape: string;
  format: MatchFormat;
  slots: FormationSlot[];
}
