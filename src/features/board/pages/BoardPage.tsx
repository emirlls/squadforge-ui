import { Megaphone } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { Segmented } from '@/shared/ui/Segmented';
import { EmptyState, PageHeader, Skeleton } from '@/shared/ui/States';
import { BoardFeed } from '../components/BoardFeed';
import { BoardPreferencesCard } from '../components/BoardPreferencesCard';
import { MyBoardApplications } from '../components/MyBoardApplications';
import { isFollowing } from '../model/preferences';
import { useBoardPreferences } from '../queries';

type View = 'listings' | 'mine';

/** The listings tab: the feed of the user's city, or what the board is while they do not follow it. */
function ListingsView() {
  const { t } = useTranslation();
  const preferences = useBoardPreferences();

  if (preferences.isPending) return <Skeleton className="h-48" />;
  const cityCode = isFollowing(preferences.data) ? preferences.data?.cityCode : null;
  if (cityCode == null) {
    return (
      <EmptyState
        icon={<Megaphone />}
        title={t('board.feed.offTitle')}
        description={t('board.feed.offText')}
      />
    );
  }
  // Another city starts on its first page.
  return <BoardFeed key={cityCode} cityCode={cityCode} />;
}

/**
 * "İlan panosu": the user's city and whether they follow the board, the open listings of teams in that city and
 * the listings they applied to.
 */
export default function BoardPage() {
  const { t } = useTranslation();
  useDocumentTitle(t('board.title'));
  // In the address (?view=mine), so notifications can link to the applications.
  const [params, setParams] = useSearchParams();
  const view: View = params.get('view') === 'mine' ? 'mine' : 'listings';
  const setView = (next: View) => setParams(next === 'mine' ? { view: next } : {}, { replace: true });

  return (
    <div>
      <PageHeader title={t('board.title')} description={t('board.subtitle')} />
      <BoardPreferencesCard />

      <div className="mt-8 mb-4">
        <Segmented
          ariaLabel={t('board.views')}
          value={view}
          onChange={setView}
          options={[
            { value: 'listings', label: t('board.feed.title') },
            { value: 'mine', label: t('board.mine.title') },
          ]}
        />
      </div>
      {view === 'listings' ? <ListingsView /> : <MyBoardApplications />}
    </div>
  );
}
