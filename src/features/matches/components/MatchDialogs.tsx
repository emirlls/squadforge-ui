import { Ban, ClipboardList, Pencil, Trophy } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useLineups } from '@/features/lineups/queries';
import { TeamCrest } from '@/features/teams/components/TeamCrest';
import { Button } from '@/shared/ui/Button';
import { Dialog, DialogContent, DialogTrigger } from '@/shared/ui/Dialog';
import { Field, Select, Textarea } from '@/shared/ui/Form';
import {
  useCancelMatch,
  useSubmitMatchResult,
  useSubmitTeamSheet,
  useUpdateMatchDetails,
} from '../queries';
import { useNow } from '@/shared/hooks/useNow';
import { matchFormFrom, toMatchDetails, validateMatchForm, type MatchFormState } from '../model/matchForm';
import type { Match } from '../types';
import { MatchFormFields } from './MatchFormFields';

/** MatchConstants.MaxScore */
const MAX_SCORE = 99;

export function EditMatchDetailsDialog({ match }: { match: Match }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<MatchFormState>(() => matchFormFrom(match));
  const update = useUpdateMatchDetails(match.id);
  const now = useNow(15_000);
  const errors = validateMatchForm(form, t, now);

  return (
    <Dialog
      open={open}
      onOpenChange={(value) => {
        if (value) setForm(matchFormFrom(match));
        setOpen(value);
      }}
    >
      <DialogTrigger asChild>
        <Button variant="secondary" size="sm">
          <Pencil /> {t('common.edit')}
        </Button>
      </DialogTrigger>
      {open && (
        <DialogContent
          size="lg"
          title={t('matches.editDetails')}
          footer={
            <>
              <Button variant="secondary" onClick={() => setOpen(false)}>
                {t('common.cancel')}
              </Button>
              <Button
                disabled={Object.keys(errors).length > 0}
                loading={update.isPending}
                onClick={() => update.mutate(toMatchDetails(form), { onSuccess: () => setOpen(false) })}
              >
                {t('common.save')}
              </Button>
            </>
          }
        >
          <MatchFormFields state={form} onChange={setForm} errors={errors} />
        </DialogContent>
      )}
    </Dialog>
  );
}

export function SubmitTeamSheetDialog({ match, teamId }: { match: Match; teamId: string }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const lineups = useLineups(teamId, open);
  const eligible = lineups.data?.filter((l) => l.format === match.format) ?? [];
  const [lineupId, setLineupId] = useState('');
  const submit = useSubmitTeamSheet(match.id);
  const selected = lineupId || eligible[0]?.id || '';

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="secondary" size="sm">
          <ClipboardList /> {t('matches.submitTeamSheet')}
        </Button>
      </DialogTrigger>
      {open && (
        <DialogContent
          size="sm"
          title={t('matches.teamSheetTitle')}
          description={t('matches.teamSheetText')}
          footer={
            <>
              <Button variant="secondary" onClick={() => setOpen(false)}>
                {t('common.cancel')}
              </Button>
              <Button
                disabled={!selected}
                loading={submit.isPending}
                onClick={() => submit.mutate(selected, { onSuccess: () => setOpen(false) })}
              >
                {t('matches.submitTeamSheet')}
              </Button>
            </>
          }
        >
          {lineups.isPending ? null : eligible.length === 0 ? (
            <p className="text-sm text-muted">{t('matches.noLineups')}</p>
          ) : (
            <Field label={t('matches.chooseLineup')}>
              <Select value={selected} onChange={(e) => setLineupId(e.target.value)}>
                {eligible.map((lineup) => (
                  <option key={lineup.id} value={lineup.id}>
                    {lineup.name}
                    {lineup.isComplete ? '' : ` · ${t('lineups.incomplete')}`}
                  </option>
                ))}
              </Select>
            </Field>
          )}
        </DialogContent>
      )}
    </Dialog>
  );
}

const ScoreStepper = ({ value, onChange, label }: { value: number; onChange: (value: number) => void; label: string }) => (
  <div className="flex items-center gap-2" role="group" aria-label={label}>
    <button
      type="button"
      onClick={() => onChange(Math.max(0, value - 1))}
      className="grid size-10 place-items-center rounded-xl border border-border text-xl font-bold hover:bg-surface-2"
      aria-label="-1"
    >
      −
    </button>
    <span className="w-14 text-center font-display text-5xl font-extrabold tabular">{value}</span>
    <button
      type="button"
      onClick={() => onChange(Math.min(MAX_SCORE, value + 1))}
      className="grid size-10 place-items-center rounded-xl border border-border text-xl font-bold hover:bg-surface-2"
      aria-label="+1"
    >
      +
    </button>
  </div>
);

export function SubmitResultDialog({ match, label }: { match: Match; label?: string }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [home, setHome] = useState(0);
  const [away, setAway] = useState(0);
  const submit = useSubmitMatchResult(match.id);

  return (
    <Dialog
      open={open}
      onOpenChange={(value) => {
        if (value) {
          setHome(match.pendingResult?.homeScore ?? 0);
          setAway(match.pendingResult?.awayScore ?? 0);
        }
        setOpen(value);
      }}
    >
      <DialogTrigger asChild>
        <Button size="sm" variant={label ? 'secondary' : 'primary'}>
          <Trophy /> {label ?? t('matches.submitResult')}
        </Button>
      </DialogTrigger>
      {open && (
        <DialogContent
          size="md"
          title={t('matches.resultTitle')}
          description={t('matches.resultText')}
          footer={
            <>
              <Button variant="secondary" onClick={() => setOpen(false)}>
                {t('common.cancel')}
              </Button>
              <Button
                loading={submit.isPending}
                onClick={() => submit.mutate({ homeScore: home, awayScore: away }, { onSuccess: () => setOpen(false) })}
              >
                {t('matches.submitResult')}
              </Button>
            </>
          }
        >
          <div className="grid grid-cols-2 gap-4">
            {[
              { team: match.homeTeam, value: home, set: setHome },
              { team: match.awayTeam, value: away, set: setAway },
            ].map(({ team, value, set }, i) => (
              <div key={i} className="flex flex-col items-center gap-3 rounded-2xl border border-border bg-surface-2/60 p-4">
                {team && <TeamCrest team={team} size="lg" />}
                <span className="max-w-full truncate text-center font-display text-lg font-bold uppercase">{team?.name}</span>
                <ScoreStepper value={value} onChange={set} label={team?.name ?? ''} />
              </div>
            ))}
          </div>
        </DialogContent>
      )}
    </Dialog>
  );
}

export function CancelMatchDialog({ match }: { match: Match }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState('');
  const cancel = useCancelMatch(match.id);

  return (
    <Dialog
      open={open}
      onOpenChange={(value) => {
        if (value) setReason('');
        setOpen(value);
      }}
    >
      <DialogTrigger asChild>
        <Button size="sm" variant="danger-ghost">
          <Ban /> {t('matches.cancel')}
        </Button>
      </DialogTrigger>
      {open && (
        <DialogContent
          size="sm"
          title={t('matches.cancelTitle')}
          footer={
            <>
              <Button variant="secondary" onClick={() => setOpen(false)}>
                {t('common.cancel')}
              </Button>
              <Button
                variant="danger"
                loading={cancel.isPending}
                onClick={() => cancel.mutate(reason.trim() || null, { onSuccess: () => setOpen(false) })}
              >
                {t('matches.cancel')}
              </Button>
            </>
          }
        >
          <Field label={t('matches.cancelReason')} optional optionalLabel={t('common.optional')}>
            <Textarea value={reason} maxLength={256} rows={3} onChange={(e) => setReason(e.target.value)} />
          </Field>
        </DialogContent>
      )}
    </Dialog>
  );
}
