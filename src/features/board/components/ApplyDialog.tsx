import { Eye, EyeOff, Lock, Pencil, Send } from 'lucide-react';
import { useState, type FormEvent, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useProfile } from '@/features/auth/queries';
import { PositionOptions } from '@/features/lookups/components/PositionOptions';
import { OverallPlayerCard } from '@/features/playerCards/components/OverallPlayerCard';
import { useMyPlayerCard } from '@/features/playerCards/queries';
import { BoardApplicationStatus } from '@/shared/domain/enums';
import { Button, type ButtonProps } from '@/shared/ui/Button';
import { Dialog, DialogContent, DialogTrigger } from '@/shared/ui/Dialog';
import { Field, Input, Select, Textarea } from '@/shared/ui/Form';
import { Skeleton } from '@/shared/ui/States';
import { Switch } from '@/shared/ui/Switch';
import {
  applyFormFrom,
  MAX_AGE,
  MESSAGE_MAX_LENGTH,
  MIN_AGE,
  PHONE_MAX_LENGTH,
  toApplyInput,
  validateApplyForm,
  type ApplyFormState,
} from '../model/applyForm';
import { applyAction, type ApplyAction } from '../model/listing';
import { useApplyToBoardListing } from '../queries';
import type { BoardListing } from '../types';

const FORM_ID = 'board-apply-form';

const triggerIcons: Record<ApplyAction, ReactNode> = { apply: <Send />, edit: <Pencil />, view: <Eye /> };

const CARD_WIDTH = 'w-full max-w-[12rem]';

/** The overall card as the head coach will see it, or a placeholder while it is not shared. */
function CardPreview({ shared }: { shared: boolean }) {
  const { t } = useTranslation();
  const card = useMyPlayerCard();

  return (
    <aside aria-label={t('board.apply.cardPreview')} className="flex flex-col items-center gap-2">
      <span className="text-xs font-medium tracking-wide text-muted uppercase">
        {t('board.apply.cardPreview')}
      </span>
      {!shared ? (
        <div
          className={`${CARD_WIDTH} grid h-56 place-items-center content-center gap-2 rounded-[22px] border border-dashed border-border-strong px-4 text-center text-xs text-muted`}
        >
          <EyeOff className="size-5 text-subtle" />
          {t('board.apply.cardHidden')}
        </div>
      ) : card.isPending ? (
        <Skeleton className={`${CARD_WIDTH} h-72 rounded-[22px]`} />
      ) : card.isError ? (
        <p className="text-center text-xs text-muted">{t('board.apply.cardUnavailable')}</p>
      ) : (
        <OverallPlayerCard card={card.data} className={CARD_WIDTH} />
      )}
    </aside>
  );
}

function ApplyForm({
  listing,
  initial,
  readOnly,
  onClose,
}: {
  listing: BoardListing;
  initial: ApplyFormState;
  readOnly: boolean;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const application = listing.myApplication;
  const apply = useApplyToBoardListing(listing.id, !!application);
  const [form, setForm] = useState(initial);
  const [submitted, setSubmitted] = useState(false);
  const errors = validateApplyForm(form, t);

  const set = <K extends keyof ApplyFormState>(key: K, value: ApplyFormState[K]) =>
    setForm((current) => ({ ...current, [key]: value }));

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
    if (Object.keys(errors).length > 0) return;
    apply.mutate(toApplyInput(form), { onSuccess: onClose });
  };

  // Read-only once the head coach has decided, or once the listing has closed.
  const decision =
    application && application.status !== BoardApplicationStatus.Pending ? application.status : null;
  const note = !readOnly
    ? null
    : decision
      ? t('board.apply.decidedNote', { status: t(`enums.boardApplicationStatus.${decision}`) })
      : t('board.apply.closedNote');

  return (
    <DialogContent
      size="lg"
      title={t(
        readOnly ? 'board.apply.viewTitle' : application ? 'board.apply.editTitle' : 'board.apply.title',
      )}
      description={`${listing.team.name} · ${listing.title}`}
      dismissible={!apply.isPending}
      footer={
        readOnly ? (
          <Button variant="secondary" onClick={onClose}>
            {t('common.close')}
          </Button>
        ) : (
          <>
            <Button variant="secondary" onClick={onClose}>
              {t('common.cancel')}
            </Button>
            <Button type="submit" form={FORM_ID} loading={apply.isPending}>
              <Send /> {t(application ? 'board.apply.update' : 'board.apply.submit')}
            </Button>
          </>
        )
      }
    >
      {note && (
        <p className="mb-5 rounded-xl border border-border bg-surface-2 px-4 py-3 text-sm text-muted">
          {note}
        </p>
      )}
      <form
        id={FORM_ID}
        noValidate
        onSubmit={submit}
        className="grid gap-6 sm:grid-cols-[minmax(0,1fr)_12rem]"
      >
        <fieldset disabled={readOnly} className="grid min-w-0 content-start gap-4 sm:grid-cols-2">
          <legend className="sr-only">{t('board.apply.title')}</legend>
          <Field
            label={t('board.apply.age')}
            optional
            optionalLabel={t('common.optional')}
            error={submitted ? errors.age : undefined}
          >
            <Input
              type="number"
              inputMode="numeric"
              min={MIN_AGE}
              max={MAX_AGE}
              value={form.age}
              onChange={(e) => set('age', e.target.value)}
            />
          </Field>
          <Field label={t('board.apply.position')} optional optionalLabel={t('common.optional')}>
            <Select value={form.position} onChange={(e) => set('position', e.target.value)}>
              <option value="">{t('common.notSet')}</option>
              <PositionOptions />
            </Select>
          </Field>
          <Field
            className="sm:col-span-2"
            label={t('board.apply.message')}
            optional
            optionalLabel={t('common.optional')}
            error={submitted ? errors.message : undefined}
          >
            <Textarea
              rows={3}
              maxLength={MESSAGE_MAX_LENGTH}
              value={form.message}
              placeholder={t('board.apply.messagePlaceholder')}
              onChange={(e) => set('message', e.target.value)}
            />
          </Field>
          <Field
            className="sm:col-span-2"
            label={t('board.apply.phone')}
            optional
            optionalLabel={t('common.optional')}
            hint={
              <span className="inline-flex items-center gap-1.5">
                <Lock className="size-3.5 shrink-0" /> {t('board.apply.phoneHint')}
              </span>
            }
            error={submitted ? errors.contactPhone : undefined}
          >
            <Input
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              maxLength={PHONE_MAX_LENGTH}
              value={form.contactPhone}
              placeholder="0532 123 45 67"
              onChange={(e) => set('contactPhone', e.target.value)}
            />
          </Field>
          <div className="rounded-2xl border border-border bg-surface-2/60 p-4 sm:col-span-2">
            <Switch
              checked={form.sharesPlayerCard}
              onCheckedChange={(checked) => set('sharesPlayerCard', checked)}
              disabled={readOnly}
              label={t('board.apply.shareCard')}
              description={t('board.apply.shareCardHint')}
            />
          </div>
        </fieldset>
        <CardPreview shared={form.sharesPlayerCard} />
      </form>
    </DialogContent>
  );
}

/** Waits for the account profile, whose phone number prefills a new application. */
function ApplyDialogBody({
  listing,
  readOnly,
  onClose,
}: {
  listing: BoardListing;
  readOnly: boolean;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const profile = useProfile();

  if (!listing.myApplication && profile.isPending) {
    return (
      <DialogContent size="lg" title={t('board.apply.title')}>
        <Skeleton className="h-72" />
      </DialogContent>
    );
  }
  return (
    <ApplyForm
      listing={listing}
      readOnly={readOnly}
      initial={applyFormFrom(listing.myApplication, profile.data?.phoneNumber)}
      onClose={onClose}
    />
  );
}

/**
 * "Başvur", "Başvurunu düzenle" or "Başvurunu gör": age, position, a message and a phone number for the listing's
 * head coach, and whether they may see the player card. Nothing for the listing's own head coach.
 */
export function ApplyDialog({ listing, size = 'sm' }: { listing: BoardListing; size?: ButtonProps['size'] }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const action = applyAction(listing);
  if (!action) return null;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size={size} variant={action === 'apply' ? 'primary' : 'secondary'}>
          {triggerIcons[action]} {t(`board.apply.${action}`)}
        </Button>
      </DialogTrigger>
      {open && (
        <ApplyDialogBody listing={listing} readOnly={action === 'view'} onClose={() => setOpen(false)} />
      )}
    </Dialog>
  );
}
