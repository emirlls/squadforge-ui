import { ArrowLeft, Check, CheckCircle2, CircleDashed, CloudOff, Gauge, Loader2, NotebookPen, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useParams } from 'react-router';
import { usePermissions } from '@/features/auth/queries';
import { useFormations, useLabels } from '@/features/lookups/queries';
import { useTeamContext } from '@/features/teams/context';
import { paths } from '@/shared/config/paths';
import { LineupPermissions } from '@/shared/domain/permissions';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { formatRating } from '@/shared/lib/format';
import { Badge } from '@/shared/ui/Badge';
import { Button, ButtonLink } from '@/shared/ui/Button';
import { useConfirm } from '@/shared/ui/ConfirmDialog';
import { Input, Select, Textarea } from '@/shared/ui/Form';
import { ErrorState, Skeleton } from '@/shared/ui/States';
import { LineupBoard } from '../components/LineupBoard';
import { SlotPickerDialog } from '../components/SlotPickerDialog';
import { SuggestDialog } from '../components/SuggestDialog';
import { useLineupEditor, type SaveStatus } from '../hooks/useLineupEditor';
import {
  applySuggestion,
  changeFormation,
  clearSlot,
  placeInSlot,
  setCaptain,
  type DraftSlot,
} from '../model/lineupDraft';
import { useDeleteLineup, useLineup } from '../queries';
import type { Lineup } from '../types';

const SaveIndicator = ({ status }: { status: SaveStatus }) => {
  const { t } = useTranslation();
  if (status === 'idle') return null;
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted" role="status">
      {status === 'saving' && <Loader2 className="size-3.5 animate-spin" />}
      {status === 'saved' && <Check className="size-3.5 text-primary" />}
      {status === 'error' && <CloudOff className="size-3.5 text-danger" />}
      {status === 'saving' ? t('common.saving') : status === 'saved' ? t('lineups.saved') : t('errors.generic')}
    </span>
  );
};

/** Text field that saves when it loses focus. */
function BlurSaveText({
  value,
  onSave,
  multiline,
  placeholder,
  maxLength,
  className,
  readOnly,
}: {
  value: string;
  onSave: (value: string) => void;
  multiline?: boolean;
  placeholder?: string;
  maxLength: number;
  className?: string;
  readOnly?: boolean;
}) {
  const [text, setText] = useState(value);
  // Follow the saved value when it changes on the server (adjusting state during render, not in an effect).
  const [synced, setSynced] = useState(value);
  if (synced !== value) {
    setSynced(value);
    setText(value);
  }
  const save = () => text.trim() !== value.trim() && onSave(text.trim());

  return multiline ? (
    <Textarea
      value={text}
      rows={4}
      maxLength={maxLength}
      placeholder={placeholder}
      readOnly={readOnly}
      onChange={(e) => setText(e.target.value)}
      onBlur={save}
      className={className}
    />
  ) : (
    <Input
      value={text}
      maxLength={maxLength}
      readOnly={readOnly}
      onChange={(e) => setText(e.target.value)}
      onBlur={save}
      onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
      className={className}
    />
  );
}

function Editor({ lineup }: { lineup: Lineup }) {
  const { t } = useTranslation();
  const labels = useLabels();
  const navigate = useNavigate();
  const confirm = useConfirm();
  const { team, isHeadCoach } = useTeamContext();
  const { has } = usePermissions();
  const formations = useFormations(lineup.format);
  const { draft, commit, status } = useLineupEditor(team.id, lineup);
  const remove = useDeleteLineup(team.id);
  const [pickerSlot, setPickerSlot] = useState<DraftSlot | null>(null);
  useDocumentTitle(lineup.name);

  const canEdit = isHeadCoach && has(LineupPermissions.Update);
  const canSuggest = canEdit && has(LineupPermissions.Suggest);
  const canDelete = isHeadCoach && has(LineupPermissions.Delete);
  const currentSlot = pickerSlot ? (draft.slots.find((s) => s.slotIndex === pickerSlot.slotIndex) ?? null) : null;

  const handleDelete = async () => {
    if (
      await confirm({
        title: t('lineups.deleteTitle', { name: lineup.name }),
        description: t('lineups.deleteText'),
        confirmLabel: t('common.delete'),
        tone: 'danger',
      })
    ) {
      remove.mutate(lineup.id, { onSuccess: () => navigate(paths.teamLineups(team.id), { replace: true }) });
    }
  };

  return (
    <div>
      <div className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex min-w-0 items-center gap-3">
          <ButtonLink to={paths.teamLineups(team.id)} variant="ghost" size="icon" aria-label={t('common.back')}>
            <ArrowLeft />
          </ButtonLink>
          <div className="min-w-0">
            {canEdit ? (
              <BlurSaveText
                value={draft.name}
                maxLength={64}
                onSave={(name) => name && commit((d) => ({ ...d, name }))}
                className="h-11 border-transparent bg-transparent px-2 font-display text-2xl font-extrabold tracking-wide uppercase shadow-none hover:border-border"
              />
            ) : (
              <h2 className="truncate font-display text-2xl font-extrabold tracking-wide uppercase">{lineup.name}</h2>
            )}
            <div className="flex flex-wrap items-center gap-2 px-2">
              <Badge tone="outline">{labels.format(lineup.format)}</Badge>
              {lineup.isComplete ? (
                <Badge tone="success">
                  <CheckCircle2 /> {t('lineups.complete')}
                </Badge>
              ) : (
                <Badge tone="warning">
                  <CircleDashed /> {t('lineups.incomplete')}
                </Badge>
              )}
              <SaveIndicator status={status} />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2 rounded-xl border border-border bg-surface px-3 py-1.5">
            <Gauge className="size-4 text-primary" />
            <span className="text-xs text-muted">{t('lineups.strength')}</span>
            <span className="font-display text-xl font-bold tabular">{formatRating(lineup.teamStrength)}</span>
          </div>
          <div className="w-36">
            <Select
              value={draft.formationCode}
              disabled={!canEdit}
              aria-label={t('lineups.formation')}
              onChange={(e) => {
                const formation = formations.data?.find((f) => f.code === e.target.value);
                if (formation) commit((d) => changeFormation(d, formation));
              }}
            >
              {formations.data?.map((formation) => (
                <option key={formation.code} value={formation.code}>
                  {formation.shape}
                </option>
              ))}
            </Select>
          </div>
          {canSuggest && (
            <SuggestDialog
              teamId={team.id}
              format={lineup.format}
              formationCode={draft.formationCode}
              members={team.members}
              onApply={(suggestion) => commit((d) => applySuggestion(d, suggestion))}
            />
          )}
          {canDelete && (
            <Button variant="danger-ghost" size="icon" onClick={handleDelete} aria-label={t('common.delete')}>
              <Trash2 />
            </Button>
          )}
        </div>
      </div>

      {!canEdit && (
        <p className="mb-4 rounded-xl border border-border bg-surface-2 px-3.5 py-2.5 text-sm text-muted">
          {t('lineups.readOnly')}
        </p>
      )}

      <LineupBoard
        draft={draft}
        lineup={lineup}
        members={team.members}
        teamColor={team.primaryColor}
        readOnly={!canEdit}
        onChange={commit}
        onSlotClick={(slot) => canEdit && setPickerSlot(slot)}
        aside={
          <section>
            <h3 className="mb-2 flex items-center gap-2 font-display text-lg font-bold tracking-wide uppercase">
              <NotebookPen className="size-4 text-primary" /> {t('lineups.notes')}
            </h3>
            {canEdit ? (
              <BlurSaveText
                multiline
                value={draft.notes ?? ''}
                maxLength={1000}
                placeholder={t('lineups.notesPlaceholder')}
                onSave={(notes) => commit((d) => ({ ...d, notes: notes || null }))}
              />
            ) : (
              <p className="rounded-xl border border-border bg-surface p-3 text-sm whitespace-pre-line text-muted">
                {lineup.notes || '—'}
              </p>
            )}
          </section>
        }
      />

      <SlotPickerDialog
        slot={currentSlot}
        draft={draft}
        members={team.members}
        onClose={() => setPickerSlot(null)}
        onPick={(memberId) => {
          if (currentSlot) commit((d) => placeInSlot(d, memberId, currentSlot.slotIndex));
          setPickerSlot(null);
        }}
        onClear={() => {
          if (currentSlot) commit((d) => clearSlot(d, currentSlot.slotIndex));
          setPickerSlot(null);
        }}
        onCaptain={(memberId) => {
          commit((d) => setCaptain(d, memberId));
          setPickerSlot(null);
        }}
      />
    </div>
  );
}

export default function LineupEditorPage() {
  const { lineupId = '' } = useParams();
  const { team } = useTeamContext();
  const lineup = useLineup(team.id, lineupId);

  if (lineup.isPending) {
    return (
      <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
        <Skeleton className="mx-auto aspect-[68/100] w-full max-w-[34rem]" />
        <Skeleton className="h-96" />
      </div>
    );
  }
  if (lineup.isError) return <ErrorState error={lineup.error} onRetry={() => lineup.refetch()} />;

  return <Editor key={lineup.data.id} lineup={lineup.data} />;
}
