import { useMutation, useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { useLabels } from '@/features/lookups/queries';
import { cardFaceSkills } from '@/features/teams/model/playerCard';
import { site } from '@/shared/config/site';
import { currentLanguage } from '@/shared/i18n';
import { isHexColor } from '@/shared/lib/color';
import { formatRating, ratingTier } from '@/shared/lib/format';
import { mainTeam, overallCardView } from '../model/playerCard';
import { playerCardKeys } from '../queries';
import type { PlayerCardData } from '../types';
import { shareOrDownloadImage } from './shareImage';
import { renderPlayerCardStory, type PlayerCardStory } from './storyImage';

/** The shirt colour of a card without a team colour, as on the app's cards. */
const DEFAULT_SHIRT_COLOR = '#16a34a';

type StoryContent = Omit<PlayerCardStory, 'photo'> & { photoUrl: string | null };

/** The profile photo for the card's art; a card without it beats no card when it cannot be fetched. */
const loadPhoto = async (url: string | null) => {
  if (!url) return null;
  try {
    const response = await fetch(url);
    return response.ok ? await createImageBitmap(await response.blob()) : null;
  } catch {
    return null;
  }
};

/**
 * Shares the user's player card as a story-sized image. The image is drawn as soon as the card is on screen: share
 * sheets only open shortly after the click that asked for them, and drawing (fonts, the photo) can take longer.
 */
export const useSharePlayerCard = (card: PlayerCardData) => {
  const { t } = useTranslation();
  const labels = useLabels();
  const language = currentLanguage();

  const content = useMemo<StoryContent>(() => {
    const team = mainTeam(card);
    const view = overallCardView(card, team);
    const ratings = new Map(view.skillRatings.map((rating) => [rating.attribute, rating.value]));
    return {
      name: view.displayName,
      rating: formatRating(view.overallRating),
      position: view.position ? labels.positionCode(view.position) : '—',
      shirtNumber: view.shirtNumber,
      shirtColor:
        team?.primaryColor && isHexColor(team.primaryColor) ? team.primaryColor : DEFAULT_SHIRT_COLOR,
      tier: ratingTier(view.overallRating),
      skills: cardFaceSkills.map((attribute) => ({
        label: t(`enums.skillShort.${attribute}`),
        value: formatRating(ratings.get(attribute)),
      })),
      heading: team?.name ?? t('playerCards.share.heading'),
      footer: t('playerCards.share.footer'),
      site: site.domain,
      language,
      photoUrl: view.photoUrl,
    };
  }, [card, labels, t, language]);

  const image = useQuery({
    queryKey: playerCardKeys.storyImage(content),
    queryFn: async () => renderPlayerCardStory({ ...content, photo: await loadPhoto(content.photoUrl) }),
    staleTime: Infinity,
    gcTime: 10 * 60_000,
    retry: false,
  });

  const share = useMutation({
    mutationFn: async () => {
      const blob = image.data ?? (await image.refetch({ throwOnError: true })).data;
      if (!blob) throw new Error('The card image is missing.');
      const file = new File([blob], `${t('playerCards.share.fileName')}.png`, { type: 'image/png' });
      return shareOrDownloadImage(file, t('playerCards.share.text', { url: site.url }));
    },
    onSuccess: (outcome) => {
      if (outcome === 'downloaded') toast.success(t('playerCards.share.downloaded'));
    },
    onError: () => toast.error(t('playerCards.share.failed')),
    meta: { silentError: true },
  });

  return { share: () => share.mutate(), isSharing: share.isPending };
};
