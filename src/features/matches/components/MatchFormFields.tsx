import { LocateFixed } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toDateTimeLocalInput } from '@/shared/lib/datetime';
import { Button } from '@/shared/ui/Button';
import { Field, Input, Textarea } from '@/shared/ui/Form';
import { MAX_DURATION, MIN_DURATION, type MatchFormErrors, type MatchFormState } from '../model/matchForm';

/** Kick-off, duration, venue (with "use my location") and notes; both head coaches can edit these. */
export function MatchFormFields({
  state,
  onChange,
  errors,
}: {
  state: MatchFormState;
  onChange: (state: MatchFormState) => void;
  errors: MatchFormErrors;
}) {
  const { t } = useTranslation();
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const set = (key: keyof MatchFormState) => (value: string) => onChange({ ...state, [key]: value });

  const useMyLocation = () => {
    if (!navigator.geolocation) {
      setLocationError(t('matches.locationFailed'));
      return;
    }
    setLocating(true);
    setLocationError(null);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocating(false);
        onChange({
          ...state,
          latitude: position.coords.latitude.toFixed(6),
          longitude: position.coords.longitude.toFixed(6),
        });
      },
      () => {
        setLocating(false);
        setLocationError(t('matches.locationFailed'));
      },
      { enableHighAccuracy: true, timeout: 10_000 },
    );
  };

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field label={t('matches.kickoff')} error={errors.kickoffAt} optional optionalLabel={t('common.optional')}>
        <Input
          type="datetime-local"
          value={state.kickoffAt}
          min={toDateTimeLocalInput(new Date())}
          onChange={(e) => set('kickoffAt')(e.target.value)}
        />
      </Field>
      <Field label={t('matches.duration')} error={errors.durationMinutes}>
        <Input
          type="number"
          min={MIN_DURATION}
          max={MAX_DURATION}
          step={5}
          inputMode="numeric"
          value={state.durationMinutes}
          onChange={(e) => set('durationMinutes')(e.target.value)}
        />
      </Field>
      <Field label={t('matches.venueName')} error={errors.venueName} optional optionalLabel={t('common.optional')}>
        <Input value={state.venueName} maxLength={128} onChange={(e) => set('venueName')(e.target.value)} />
      </Field>
      <Field label={t('matches.venueAddress')} optional optionalLabel={t('common.optional')}>
        <Input value={state.venueAddress} maxLength={256} onChange={(e) => set('venueAddress')(e.target.value)} />
      </Field>
      <div className="grid grid-cols-[1fr_1fr_auto] items-end gap-2 sm:col-span-2">
        <Field label={t('matches.latitude')} error={errors.latitude}>
          <Input inputMode="decimal" value={state.latitude} onChange={(e) => set('latitude')(e.target.value)} />
        </Field>
        <Field label={t('matches.longitude')} error={errors.longitude}>
          <Input inputMode="decimal" value={state.longitude} onChange={(e) => set('longitude')(e.target.value)} />
        </Field>
        <Button variant="secondary" onClick={useMyLocation} loading={locating} aria-label={t('matches.useMyLocation')}>
          {!locating && <LocateFixed />}
          <span className="hidden sm:inline">{t('matches.useMyLocation')}</span>
        </Button>
        {locationError && <p className="col-span-3 text-xs text-danger">{locationError}</p>}
      </div>
      <Field className="sm:col-span-2" label={t('matches.notes')} optional optionalLabel={t('common.optional')}>
        <Textarea
          value={state.notes}
          maxLength={1000}
          rows={2}
          placeholder={t('matches.notesPlaceholder')}
          onChange={(e) => set('notes')(e.target.value)}
        />
      </Field>
    </div>
  );
}
