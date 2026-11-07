import { Share2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/shared/ui/Button';
import { useSharePlayerCard } from '../share/useSharePlayerCard';
import type { PlayerCardData } from '../types';

/** One click: the card as an image for an Instagram story or a WhatsApp status (downloaded where sharing files is not possible). */
export function SharePlayerCardButton({ card }: { card: PlayerCardData }) {
  const { t } = useTranslation();
  const { share, isSharing } = useSharePlayerCard(card);

  return (
    <Button variant="secondary" size="sm" onClick={share} loading={isSharing}>
      {!isSharing && <Share2 />}
      {isSharing ? t('playerCards.share.preparing') : t('playerCards.share.button')}
    </Button>
  );
}
