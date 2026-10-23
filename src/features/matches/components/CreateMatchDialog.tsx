import { Swords } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { useLabels } from '@/features/lookups/queries';
import { paths } from '@/shared/config/paths';
import { allMatchFormats, MatchFormat } from '@/shared/domain/enums';
import { cn } from '@/shared/lib/cn';
import { Button } from '@/shared/ui/Button';
import { Dialog, DialogContent, DialogTrigger } from '@/shared/ui/Dialog';
import { Field, Input } from '@/shared/ui/Form';
import { useNow } from '@/shared/hooks/useNow';
import { emptyMatchForm, toMatchDetails, validateMatchForm, type MatchFormState } from '../model/matchForm';
import { useCreateMatch } from '../queries';
import { MatchFormFields } from './MatchFormFields';

/** MatchConstants invitation validity */
const MIN_VALIDITY = 1;
const MAX_VALIDITY = 336;

export function CreateMatchDialog({ teamId, cityCode }: { teamId: string; cityCode: number | null }) {
  const { t } = useTranslation();
  const labels = useLabels();
  const navigate = useNavigate();
  const create = useCreateMatch();
  const [open, setOpen] = useState(false);
  const [format, setFormat] = useState<MatchFormat>(MatchFormat.SevenASide);
  const [form, setForm] = useState<MatchFormState>(emptyMatchForm);
  const [validity, setValidity] = useState('72');
  const [submitted, setSubmitted] = useState(false);

  const now = useNow(15_000);
  const errors = validateMatchForm(form, t, now);
  const validityValue = Number(validity);
  const validityError =
    !Number.isInteger(validityValue) || validityValue < MIN_VALIDITY || validityValue > MAX_VALIDITY
      ? t('validation.range', { min: MIN_VALIDITY, max: MAX_VALIDITY })
      : undefined;
  const valid = Object.keys(errors).length === 0 && !validityError;

  const submit = () => {
    setSubmitted(true);
    if (!valid) return;
    create.mutate(
      { teamId, format, ...toMatchDetails(form), invitationValidityHours: validityValue },
      {
        onSuccess: (match) => {
          setOpen(false);
          navigate(paths.match(teamId, match.id));
        },
      },
    );
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(value) => {
        if (value) {
          setForm(emptyMatchForm());
          setValidity('72');
          setSubmitted(false);
        }
        setOpen(value);
      }}
    >
      <DialogTrigger asChild>
        <Button>
          <Swords /> {t('matches.challenge')}
        </Button>
      </DialogTrigger>
      {open && (
        <DialogContent
          size="lg"
          title={t('matches.challengeTitle')}
          description={t('matches.challengeText')}
          dismissible={!create.isPending}
          footer={
            <>
              <Button variant="secondary" onClick={() => setOpen(false)}>
                {t('common.cancel')}
              </Button>
              <Button onClick={submit} loading={create.isPending}>
                <Swords /> {t('common.create')}
              </Button>
            </>
          }
        >
          <div className="space-y-5">
            <Field label={t('matches.format')}>
              <div className="flex flex-wrap gap-2">
                {allMatchFormats.map((value) => (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={format === value}
                    onClick={() => setFormat(value)}
                    className={cn(
                      'rounded-xl border px-3.5 py-2 text-sm font-medium transition',
                      format === value
                        ? 'border-primary bg-primary-soft text-primary'
                        : 'border-border text-muted hover:border-border-strong hover:text-foreground',
                    )}
                  >
                    {labels.format(value)}
                  </button>
                ))}
              </div>
            </Field>
            <MatchFormFields
              state={form}
              onChange={setForm}
              errors={submitted ? errors : {}}
              cityCode={cityCode}
            />
            <Field label={t('matches.invitationValidity')} error={submitted ? validityError : undefined} className="sm:w-1/2">
              <Input
                type="number"
                min={MIN_VALIDITY}
                max={MAX_VALIDITY}
                inputMode="numeric"
                value={validity}
                onChange={(e) => setValidity(e.target.value)}
              />
            </Field>
          </div>
        </DialogContent>
      )}
    </Dialog>
  );
}
