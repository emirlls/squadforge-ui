import { Crown, Eraser } from 'lucide-react';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useLabels } from '@/features/lookups/queries';
import type { TeamMember } from '@/features/teams/types';
import { getPositionLine } from '@/shared/domain/enums';
import { cn } from '@/shared/lib/cn';
import { formatRating } from '@/shared/lib/format';
import { Avatar } from '@/shared/ui/Avatar';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Dialog, DialogContent } from '@/shared/ui/Dialog';
import { locate, type DraftSlot, type LineupDraft } from '../model/lineupDraft';

/** How well a player fits a position: exact position, then same line, then nothing. */
const fit = (member: TeamMember, slot: DraftSlot) => {
  const positions = [member.bestPosition, member.primaryPosition, member.secondaryPosition];
  if (positions.includes(slot.position)) return 2;
  if (positions.some((p) => p != null && getPositionLine(p) === getPositionLine(slot.position))) return 1;
  return 0;
};

export function SlotPickerDialog({
  slot,
  draft,
  members,
  onPick,
  onClear,
  onCaptain,
  onClose,
}: {
  slot: DraftSlot | null;
  draft: LineupDraft;
  members: TeamMember[];
  onPick: (memberId: string) => void;
  onClear: () => void;
  onCaptain: (memberId: string | null) => void;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const labels = useLabels();

  const candidates = useMemo(
    () =>
      slot
        ? [...members].sort((a, b) => fit(b, slot) - fit(a, slot) || b.overallRating - a.overallRating)
        : [],
    [members, slot],
  );

  if (!slot) return null;
  const occupant = members.find((m) => m.id === slot.memberId);
  const isCaptain = !!occupant && draft.captainId === occupant.id;

  const locationLabel = (member: TeamMember) => {
    const location = locate(draft, member.id);
    if (location.kind === 'slot') {
      const code = draft.slots.find((s) => s.slotIndex === location.slotIndex)?.positionCode;
      return <Badge tone="success">{code}</Badge>;
    }
    if (location.kind === 'substitute') return <Badge tone="info">{t('lineups.substitutes')}</Badge>;
    return null;
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        size="md"
        title={t('lineups.pickPlayer', { position: `${slot.positionCode} · ${labels.position(slot.position)}` })}
        footer={
          occupant ? (
            <>
              <Button variant="danger-ghost" onClick={onClear}>
                <Eraser /> {t('lineups.clearSlot')}
              </Button>
              <Button variant="secondary" onClick={() => onCaptain(isCaptain ? null : occupant.id)}>
                <Crown /> {isCaptain ? t('lineups.removeCaptain') : t('lineups.makeCaptain')}
              </Button>
            </>
          ) : undefined
        }
      >
        <ul className="-mx-2 space-y-1">
          {candidates.map((member) => {
            const score = fit(member, slot);
            const selected = member.id === slot.memberId;
            return (
              <li key={member.id}>
                <button
                  type="button"
                  onClick={() => onPick(member.id)}
                  className={cn(
                    'flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left transition hover:bg-surface-2',
                    selected && 'bg-primary-soft',
                  )}
                >
                  <Avatar name={member.displayName} size="sm" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="truncate text-sm font-medium">{member.displayName}</span>
                      {member.shirtNumber != null && <span className="text-xs text-subtle">#{member.shirtNumber}</span>}
                    </div>
                    <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-muted">
                      {[member.bestPosition, member.primaryPosition, member.secondaryPosition]
                        .filter((p, i, all): p is NonNullable<typeof p> => p != null && all.indexOf(p) === i)
                        .map((p) => (
                          <span
                            key={p}
                            className={cn(
                              'rounded px-1 font-display font-bold tracking-wide',
                              p === slot.position ? 'bg-primary text-primary-foreground' : 'bg-surface-3',
                            )}
                          >
                            {labels.positionCode(p)}
                          </span>
                        ))}
                      {locationLabel(member)}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-display text-xl font-bold tabular">{formatRating(member.overallRating)}</div>
                    <div className="flex justify-end gap-0.5" aria-label={t('lineups.fit')}>
                      {[0, 1].map((i) => (
                        <span key={i} className={cn('h-1 w-3 rounded-full', i < score ? 'bg-primary' : 'bg-surface-3')} />
                      ))}
                    </div>
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      </DialogContent>
    </Dialog>
  );
}
