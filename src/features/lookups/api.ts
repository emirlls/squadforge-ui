import { SQUAD_FORGE, api } from '@/shared/api/http';
import type { MatchFormat } from '@/shared/domain/enums';
import type { Formation, Lookups } from './types';

export const lookupApi = {
  /** Localized enum names (Accept-Language). Anonymous. */
  get: () => api.get<Lookups>(`${SQUAD_FORGE}/lookups`),
  formations: (format?: MatchFormat) =>
    api.get<Formation[]>(`${SQUAD_FORGE}/lookups/formations`, format ? { format } : undefined),
};
