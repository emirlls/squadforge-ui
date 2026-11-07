import { useQuery } from '@tanstack/react-query';
import { playerCardApi } from './api';

export const playerCardKeys = {
  all: ['player-cards'] as const,
  mine: () => [...playerCardKeys.all, 'mine'] as const,
  /** The shareable image of a card, per everything drawn on it. */
  storyImage: (content: object) => [...playerCardKeys.all, 'story-image', content] as const,
};

export const useMyPlayerCard = () =>
  useQuery({ queryKey: playerCardKeys.mine(), queryFn: playerCardApi.mine });
