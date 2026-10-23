import { MapPin, SlidersHorizontal } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CitySelect } from '@/features/lookups/components/CitySelect';
import { useCities } from '@/features/lookups/queries';
import { Button } from '@/shared/ui/Button';
import { Card, CardContent, CardHeader } from '@/shared/ui/Card';
import { Field } from '@/shared/ui/Form';
import { ErrorState, Skeleton } from '@/shared/ui/States';
import { Switch } from '@/shared/ui/Switch';
import { canFollow, samePreferences, withCity, withFollowing } from '../model/preferences';
import { useBoardPreferences, useUpdateBoardPreferences } from '../queries';
import type { BoardPreferences } from '../types';

/** The city and the switch; the saved values show until the user changes one, and again once saved. */
function PreferencesForm({ saved }: { saved: BoardPreferences }) {
  const { t } = useTranslation();
  const { cityName } = useCities();
  const update = useUpdateBoardPreferences();
  const [draft, setDraft] = useState<BoardPreferences | null>(null);
  const shown = draft ?? saved;
  const dirty = !!draft && !samePreferences(draft, saved);

  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2 md:items-start">
        <Field label={t('board.preferences.city')}>
          <CitySelect
            value={shown.cityCode}
            onChange={(cityCode) => setDraft(withCity(shown, cityCode))}
            placeholder={t('board.preferences.chooseCity')}
          />
        </Field>
        <div className="rounded-2xl border border-border bg-surface-2/60 p-4">
          <Switch
            checked={shown.followsOpenBoard}
            onCheckedChange={(follows) => setDraft(withFollowing(shown, follows))}
            disabled={!canFollow(shown) || update.isPending}
            label={t('board.preferences.follow')}
            description={
              canFollow(shown) ? (
                t('board.preferences.followHint', { city: cityName(shown.cityCode) })
              ) : (
                <span className="inline-flex items-start gap-1.5 text-warning">
                  <MapPin className="mt-px size-3.5 shrink-0" /> {t('board.preferences.cityFirst')}
                </span>
              )
            }
          />
        </div>
      </div>
      <div className="flex justify-end">
        <Button
          disabled={!dirty}
          loading={update.isPending}
          onClick={() => update.mutate(shown, { onSuccess: () => setDraft(null) })}
        >
          {t('common.save')}
        </Button>
      </div>
    </div>
  );
}

/** "Şehrin" and "Açık ilanları göster": the board matches listings by city, so following needs one. */
export function BoardPreferencesCard() {
  const { t } = useTranslation();
  const preferences = useBoardPreferences();

  return (
    <Card>
      <CardHeader
        icon={<SlidersHorizontal />}
        title={t('board.preferences.title')}
        description={t('board.preferences.text')}
      />
      <CardContent>
        {preferences.isPending ? (
          <Skeleton className="h-28" />
        ) : preferences.isError ? (
          <ErrorState error={preferences.error} onRetry={() => preferences.refetch()} />
        ) : (
          <PreferencesForm saved={preferences.data} />
        )}
      </CardContent>
    </Card>
  );
}
