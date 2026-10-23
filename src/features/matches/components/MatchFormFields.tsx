import { useTranslation } from 'react-i18next';
import { toDateTimeLocalInput } from '@/shared/lib/datetime';
import { Field, Input, Textarea } from '@/shared/ui/Form';
import { MAX_DURATION, MIN_DURATION, type MatchFormErrors, type MatchFormState } from '../model/matchForm';
import { VenueLocationField } from './VenueLocationField';

/** Kick-off, duration, venue (with an optional point on a map) and notes; both head coaches can edit these. */
export function MatchFormFields({
  state,
  onChange,
  errors,
  cityCode,
}: {
  state: MatchFormState;
  onChange: (state: MatchFormState) => void;
  errors: MatchFormErrors;
  /** The team's city, where the venue map opens while no point is marked. */
  cityCode: number | null;
}) {
  const { t } = useTranslation();
  const set =
    <K extends keyof MatchFormState>(key: K) =>
    (value: MatchFormState[K]) =>
      onChange({ ...state, [key]: value });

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
      <div className="sm:col-span-2">
        <VenueLocationField value={state.location} onChange={set('location')} cityCode={cityCode} />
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
