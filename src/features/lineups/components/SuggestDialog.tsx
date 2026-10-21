import { Sparkles, Wand2 } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useFormations } from '@/features/lookups/queries';
import type { TeamMember } from '@/features/teams/types';
import type { MatchFormat } from '@/shared/domain/enums';
import { cn } from '@/shared/lib/cn';
import { formatRating } from '@/shared/lib/format';
import { Button } from '@/shared/ui/Button';
import { Dialog, DialogContent, DialogTrigger } from '@/shared/ui/Dialog';
import { Field, Select } from '@/shared/ui/Form';
import { useSuggestLineup } from '../queries';
import type { LineupSuggestion } from '../types';
import { FormationPreview } from './FormationPreview';

/** Asks the API for the best lineup (Hungarian assignment over voted position ratings). */
export function SuggestDialog({
  teamId,
  format,
  formationCode,
  members,
  onApply,
}: {
  teamId: string;
  format: MatchFormat;
  formationCode: string;
  members: TeamMember[];
  onApply: (suggestion: LineupSuggestion) => void;
}) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [formation, setFormation] = useState(formationCode);
  const [available, setAvailable] = useState<Set<string>>(() => new Set(members.map((m) => m.id)));
  const formations = useFormations(format);
  const suggest = useSuggestLineup(teamId);
  const suggestion = suggest.data;

  const toggle = (id: string) =>
    setAvailable((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const allSelected = available.size === members.length;

  return (
    <Dialog
      open={open}
      onOpenChange={(value) => {
        setOpen(value);
        if (value) {
          setFormation(formationCode);
          suggest.reset();
        }
      }}
    >
      <DialogTrigger asChild>
        <Button variant="secondary">
          <Sparkles /> {t('lineups.suggest')}
        </Button>
      </DialogTrigger>
      {open && (
        <DialogContent
          size="xl"
          title={t('lineups.suggestTitle')}
          description={t('lineups.suggestText')}
          footer={
            <>
              <Button variant="secondary" onClick={() => setOpen(false)}>
                {t('common.cancel')}
              </Button>
              <Button
                variant={suggestion ? 'secondary' : 'primary'}
                loading={suggest.isPending}
                disabled={available.size === 0}
                onClick={() =>
                  suggest.mutate({
                    formationCode: formation,
                    availableMemberIds: allSelected ? null : [...available],
                  })
                }
              >
                <Wand2 /> {t('lineups.generate')}
              </Button>
              {suggestion && (
                <Button
                  onClick={() => {
                    onApply(suggestion);
                    setOpen(false);
                  }}
                >
                  {t('lineups.applySuggestion')}
                </Button>
              )}
            </>
          }
        >
          <div className="grid gap-6 md:grid-cols-[1fr_16rem]">
            <div className="space-y-4">
              <Field label={t('lineups.formation')}>
                <Select value={formation} onChange={(e) => setFormation(e.target.value)}>
                  {formations.data?.map((f) => (
                    <option key={f.code} value={f.code}>
                      {f.shape}
                    </option>
                  ))}
                </Select>
              </Field>
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-sm font-medium">{t('lineups.availablePlayers')}</span>
                  <button
                    type="button"
                    className="text-xs font-medium text-primary hover:underline"
                    onClick={() => setAvailable(new Set(allSelected ? [] : members.map((m) => m.id)))}
                  >
                    {t('lineups.selectAll')}
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {[...members]
                    .sort((a, b) => b.overallRating - a.overallRating)
                    .map((member) => {
                      const selected = available.has(member.id);
                      return (
                        <button
                          key={member.id}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => toggle(member.id)}
                          className={cn(
                            'inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition',
                            selected
                              ? 'border-primary bg-primary-soft text-primary'
                              : 'border-border text-muted hover:border-border-strong',
                          )}
                        >
                          {member.displayName}
                          <span className="tabular opacity-70">{formatRating(member.overallRating)}</span>
                        </button>
                      );
                    })}
                </div>
              </div>
            </div>
            <div className="space-y-3">
              {suggestion ? (
                <>
                  <FormationPreview
                    slots={suggestion.slots}
                    labels={suggestion.slots.map((s) =>
                      s.shirtNumber != null ? String(s.shirtNumber) : (s.displayName?.slice(0, 2) ?? null),
                    )}
                  />
                  <div className="flex items-center justify-between rounded-xl bg-surface-2 px-3 py-2 text-sm">
                    <span className="text-muted">{t('lineups.strength')}</span>
                    <span className="font-display text-2xl font-bold tabular">{formatRating(suggestion.teamStrength)}</span>
                  </div>
                  <ol className="space-y-1 text-xs">
                    {suggestion.slots.map((slot) => (
                      <li key={slot.slotIndex} className="flex items-center justify-between gap-2">
                        <span className="w-10 font-display font-bold text-muted">{slot.positionCode}</span>
                        <span className="flex-1 truncate">{slot.displayName ?? '—'}</span>
                        <span className="tabular">{formatRating(slot.rating)}</span>
                      </li>
                    ))}
                  </ol>
                </>
              ) : (
                <div className="grid aspect-[68/100] place-items-center rounded-xl border border-dashed border-border-strong p-6 text-center text-sm text-muted">
                  <Sparkles className="mx-auto mb-2 size-6 text-primary" />
                  {t('lineups.suggestText')}
                </div>
              )}
            </div>
          </div>
        </DialogContent>
      )}
    </Dialog>
  );
}
