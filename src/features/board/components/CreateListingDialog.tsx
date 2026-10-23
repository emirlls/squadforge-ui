import { Megaphone } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { useCities } from '@/features/lookups/queries';
import type { Team } from '@/features/teams/types';
import { paths } from '@/shared/config/paths';
import { allPositionLines } from '@/shared/domain/enums';
import { useNow } from '@/shared/hooks/useNow';
import { toDateTimeLocalInput } from '@/shared/lib/datetime';
import { latestStartTime } from '@/shared/lib/startTime';
import { Button } from '@/shared/ui/Button';
import { Dialog, DialogContent, DialogTrigger } from '@/shared/ui/Dialog';
import { Field, Input, Select, Textarea } from '@/shared/ui/Form';
import { NumberStepper } from '@/shared/ui/NumberStepper';
import {
  DEFAULT_VALIDITY_DAYS,
  DESCRIPTION_MAX_LENGTH,
  emptyListingForm,
  LOCATION_MAX_LENGTH,
  MAX_DAYS_AHEAD,
  MAX_PLAYERS_NEEDED,
  MIN_PLAYERS_NEEDED,
  TITLE_MAX_LENGTH,
  toListingInput,
  validateListingForm,
  type ListingFormState,
} from '../model/listingForm';
import { usePublishBoardListing } from '../queries';

/** Head coach of a team with a city: publishes a call for players to the board of that city. */
export function CreateListingDialog({ team }: { team: Team }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { cityName } = useCities();
  const publish = usePublishBoardListing(team.id);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<ListingFormState>(() => emptyListingForm(''));
  const [submitted, setSubmitted] = useState(false);
  const now = useNow(15_000);
  const errors = validateListingForm(form, t, now);

  const set = <K extends keyof ListingFormState>(key: K, value: ListingFormState[K]) =>
    setForm((current) => ({ ...current, [key]: value }));

  const submit = () => {
    setSubmitted(true);
    if (Object.keys(errors).length > 0) return;
    publish.mutate(toListingInput(form), {
      onSuccess: (listing) => {
        setOpen(false);
        navigate(paths.teamBoardListing(team.id, listing.id));
      },
    });
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(value) => {
        if (value) {
          setForm(emptyListingForm(t('board.create.defaultTitle')));
          setSubmitted(false);
        }
        setOpen(value);
      }}
    >
      <DialogTrigger asChild>
        <Button>
          <Megaphone /> {t('board.create.button')}
        </Button>
      </DialogTrigger>
      {open && (
        <DialogContent
          size="lg"
          title={t('board.create.title')}
          description={t('board.create.text', { city: cityName(team.cityCode) })}
          dismissible={!publish.isPending}
          footer={
            <>
              <Button variant="secondary" onClick={() => setOpen(false)}>
                {t('common.cancel')}
              </Button>
              <Button onClick={submit} loading={publish.isPending}>
                <Megaphone /> {t('board.create.submit')}
              </Button>
            </>
          }
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <Field
              className="sm:col-span-2"
              label={t('board.create.listingTitle')}
              error={submitted ? errors.title : undefined}
            >
              <Input
                value={form.title}
                maxLength={TITLE_MAX_LENGTH}
                placeholder={t('board.create.titlePlaceholder')}
                onChange={(e) => set('title', e.target.value)}
              />
            </Field>
            <Field
              label={t('board.create.location')}
              optional
              optionalLabel={t('common.optional')}
              error={submitted ? errors.location : undefined}
            >
              <Input
                value={form.location}
                maxLength={LOCATION_MAX_LENGTH}
                placeholder={t('board.create.locationPlaceholder')}
                onChange={(e) => set('location', e.target.value)}
              />
            </Field>
            <Field
              label={t('board.create.startsAt')}
              optional
              optionalLabel={t('common.optional')}
              hint={t('board.create.startsAtHint', { days: DEFAULT_VALIDITY_DAYS })}
              error={submitted ? errors.startsAt : undefined}
            >
              <Input
                type="datetime-local"
                value={form.startsAt}
                min={toDateTimeLocalInput(new Date(now))}
                max={toDateTimeLocalInput(new Date(latestStartTime(now, MAX_DAYS_AHEAD)))}
                onChange={(e) => set('startsAt', e.target.value)}
              />
            </Field>
            <div className="flex flex-col gap-1.5">
              {/* The stepper names itself (aria-label); this is the visible label. */}
              <span aria-hidden="true" className="text-sm font-medium text-foreground">
                {t('board.create.playersNeeded')}
              </span>
              <NumberStepper
                value={form.playersNeeded}
                onChange={(value) => set('playersNeeded', value)}
                label={t('board.create.playersNeeded')}
                min={MIN_PLAYERS_NEEDED}
                max={MAX_PLAYERS_NEEDED}
              />
            </div>
            <Field label={t('board.create.wantedLine')} optional optionalLabel={t('common.optional')}>
              <Select value={form.wantedLine} onChange={(e) => set('wantedLine', e.target.value)}>
                <option value="">{t('board.create.anyLine')}</option>
                {allPositionLines.map((line) => (
                  <option key={line} value={line}>
                    {t(`enums.positionLine.${line}`)}
                  </option>
                ))}
              </Select>
            </Field>
            <Field
              className="sm:col-span-2"
              label={t('board.create.description')}
              optional
              optionalLabel={t('common.optional')}
              error={submitted ? errors.description : undefined}
            >
              <Textarea
                rows={3}
                value={form.description}
                maxLength={DESCRIPTION_MAX_LENGTH}
                placeholder={t('board.create.descriptionPlaceholder')}
                onChange={(e) => set('description', e.target.value)}
              />
            </Field>
          </div>
        </DialogContent>
      )}
    </Dialog>
  );
}
