import { Plus } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { useFormations, useLabels } from '@/features/lookups/queries';
import { paths } from '@/shared/config/paths';
import { allMatchFormats, MatchFormat } from '@/shared/domain/enums';
import { cn } from '@/shared/lib/cn';
import { Button } from '@/shared/ui/Button';
import { Dialog, DialogContent, DialogTrigger } from '@/shared/ui/Dialog';
import { Field, Input } from '@/shared/ui/Form';
import { useCreateLineup } from '../queries';
import { FormationPreview } from './FormationPreview';

export function CreateLineupDialog({ teamId }: { teamId: string }) {
  const { t } = useTranslation();
  const labels = useLabels();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [format, setFormat] = useState<MatchFormat>(MatchFormat.SevenASide);
  const [pickedFormation, setFormationCode] = useState('');
  const formations = useFormations(format);
  const create = useCreateLineup(teamId);
  // Falls back to the first formation of the chosen format until the coach picks one.
  const formationCode = formations.data?.some((f) => f.code === pickedFormation)
    ? pickedFormation
    : (formations.data?.[0]?.code ?? '');

  const nameError = name.trim().length > 64 ? t('validation.maxLength', { count: 64 }) : undefined;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus /> {t('lineups.create')}
        </Button>
      </DialogTrigger>
      {open && (
        <DialogContent
          size="lg"
          title={t('lineups.createTitle')}
          footer={
            <>
              <Button variant="secondary" onClick={() => setOpen(false)}>
                {t('common.cancel')}
              </Button>
              <Button
                loading={create.isPending}
                disabled={!name.trim() || !!nameError || !formationCode}
                onClick={() =>
                  create.mutate(
                    { name: name.trim(), formationCode },
                    {
                      onSuccess: (lineup) => {
                        setOpen(false);
                        navigate(paths.lineup(teamId, lineup.id));
                      },
                    },
                  )
                }
              >
                {t('common.create')}
              </Button>
            </>
          }
        >
          <div className="space-y-5">
            <Field label={t('lineups.name')} error={nameError}>
              <Input
                autoFocus
                value={name}
                placeholder={t('lineups.namePlaceholder')}
                onChange={(e) => setName(e.target.value)}
              />
            </Field>
            <Field label={t('lineups.format')}>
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
            <div>
              <div className="mb-2 text-sm font-medium">{t('lineups.formation')}</div>
              <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
                {formations.data?.map((formation) => (
                  <button
                    key={formation.code}
                    type="button"
                    aria-pressed={formationCode === formation.code}
                    onClick={() => setFormationCode(formation.code)}
                    className={cn(
                      'rounded-2xl border p-1.5 text-center transition',
                      formationCode === formation.code
                        ? 'border-primary ring-4 ring-primary-soft'
                        : 'border-border hover:border-border-strong',
                    )}
                  >
                    <FormationPreview slots={formation.slots} />
                    <div className="mt-1.5 font-display text-sm font-bold tracking-wide">{formation.shape}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </DialogContent>
      )}
    </Dialog>
  );
}
