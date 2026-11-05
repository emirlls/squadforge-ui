import { useTranslation } from 'react-i18next';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { KickoffSection, LandingFooter } from '../components/KickoffSection';
import { LandingHero } from '../components/LandingHero';
import { LandingNav } from '../components/LandingNav';
import { MatchWeek } from '../components/MatchWeek';
import { PlayerCardShowcase } from '../components/PlayerCardShowcase';
import { PocketSection } from '../components/PocketSection';
import { ScoreTicker } from '../components/ScoreTicker';
import { SeasonSection } from '../components/SeasonSection';
import '../landing.css';

/** What a visitor sees at the site root: the product told as a match week, with the way in to sign up or sign in. */
export default function LandingPage() {
  const { t } = useTranslation();
  useDocumentTitle(t('common.tagline'));

  return (
    <div className="min-h-dvh overflow-x-clip">
      <LandingNav />
      <main>
        <LandingHero />
        <ScoreTicker />
        <MatchWeek />
        <PlayerCardShowcase />
        <SeasonSection />
        <PocketSection />
        <KickoffSection />
      </main>
      <LandingFooter />
    </div>
  );
}
