import { SQUAD_FORGE, api } from '@/shared/api/http';
import type { PlayerCardData } from './types';

export const playerCardApi = {
  /** The signed-in user's overall card with the per-team breakdown (SquadForge.Teams.Default). */
  mine: () => api.get<PlayerCardData>(`${SQUAD_FORGE}/profile/player-card`),
};
