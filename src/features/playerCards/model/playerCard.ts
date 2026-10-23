import type { PlayerCardView } from '@/features/teams/model/playerCard';
import type { PlayerCardData, PlayerCardTeam } from '../types';

/**
 * The team whose shirt the overall card wears: where the player got the most votes, like the card's primary
 * position (the first listed team on a tie, or without votes).
 */
export const mainTeam = (card: PlayerCardData): PlayerCardTeam | null =>
  card.teams.reduce<PlayerCardTeam | null>(
    (best, team) => (!best || team.voteCount > best.voteCount ? team : best),
    null,
  );

/**
 * The overall card in the squad card's shape. It spans every team, so it shows no head coach badge (the role is
 * per team, in the breakdown); the shirt number comes from the main team.
 */
export const overallCardView = (card: PlayerCardData, team = mainTeam(card)): PlayerCardView => ({
  displayName: card.displayName,
  overallRating: card.overallRating,
  position: card.bestPosition ?? card.primaryPosition,
  skillRatings: card.skillRatings,
  shirtNumber: team?.shirtNumber ?? null,
  photoUrl: card.photoUrl,
  isHeadCoach: false,
});
