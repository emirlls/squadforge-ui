import { PlayerCard } from '@/features/teams/components/PlayerCard';
import { mainTeam, overallCardView } from '../model/playerCard';
import type { PlayerCardData } from '../types';

/**
 * A player's overall card, in the shirt of the team they got the most votes in. A shared card carries no teams and
 * wears the default colour.
 */
export function OverallPlayerCard({ card, className }: { card: PlayerCardData; className?: string }) {
  const team = mainTeam(card);
  return (
    <PlayerCard card={overallCardView(card, team)} teamColor={team?.primaryColor} className={className} />
  );
}
