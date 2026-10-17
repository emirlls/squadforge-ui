import { createContext, useContext } from 'react';
import type { Team, TeamMember } from './types';

export interface TeamContextValue {
  team: Team;
  /** The signed-in user's squad entry. */
  myMember: TeamMember | null;
  /** Teknik direktör: the domain rule behind every management action. */
  isHeadCoach: boolean;
}

export const TeamContext = createContext<TeamContextValue | null>(null);

/** The team of the current /teams/:teamId page. */
export const useTeamContext = () => {
  const value = useContext(TeamContext);
  if (!value) throw new Error('useTeamContext must be used inside TeamLayout');
  return value;
};
