import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  MouseSensor,
  pointerWithin,
  TouchSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import { ArrowDown, ArrowUp, Armchair, Plus, UserRoundX, Users } from 'lucide-react';
import { useMemo, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import type { TeamMember } from '@/features/teams/types';
import { cn } from '@/shared/lib/cn';
import { formatRating } from '@/shared/lib/format';
import { Avatar } from '@/shared/ui/Avatar';
import {
  addSubstitute,
  MAX_SUBSTITUTES,
  moveSubstitute,
  moveToBench,
  placeInSlot,
  type DraftSlot,
  type LineupDraft,
} from '../model/lineupDraft';
import type { Lineup } from '../types';
import { PitchMarkings } from './PitchMarkings';
import { PlayerToken } from './PlayerToken';

/** Keeps tokens (with their name labels) inside the pitch. */
const pitchPosition = (x: number, y: number) => ({
  left: `${6 + x * 0.88}%`,
  top: `${5 + (100 - y) * 0.9}%`,
});

const memberDragId = (memberId: string) => `member:${memberId}`;
const BENCH = 'bench';
const SUBSTITUTES = 'substitutes';

interface BoardProps {
  draft: LineupDraft;
  lineup: Lineup;
  members: TeamMember[];
  teamColor: string | null;
  readOnly: boolean;
  onChange: (change: (draft: LineupDraft) => LineupDraft) => void;
  onSlotClick: (slot: DraftSlot) => void;
  /** Rendered under the substitutes (e.g. tactical notes). */
  aside?: ReactNode;
}

function PitchSlot({
  slot,
  member,
  rating,
  ratingPending,
  isCaptain,
  teamColor,
  readOnly,
  onClick,
}: {
  slot: DraftSlot;
  member: TeamMember | undefined;
  rating: number | null;
  ratingPending: boolean;
  isCaptain: boolean;
  teamColor: string | null;
  readOnly: boolean;
  onClick: () => void;
}) {
  const { t } = useTranslation();
  const { setNodeRef: setDropRef, isOver } = useDroppable({ id: `slot:${slot.slotIndex}`, disabled: readOnly });
  const { setNodeRef: setDragRef, listeners, attributes, isDragging } = useDraggable({
    id: memberDragId(member?.id ?? `empty-${slot.slotIndex}`),
    disabled: readOnly || !member,
  });

  return (
    <div
      ref={setDropRef}
      className="absolute z-10 -translate-x-1/2 -translate-y-1/2"
      style={pitchPosition(slot.x, slot.y)}
    >
      <button
        type="button"
        ref={setDragRef}
        {...listeners}
        {...attributes}
        onClick={onClick}
        disabled={readOnly && !member}
        aria-label={member ? `${slot.positionCode} · ${member.displayName}` : t('lineups.pickPlayer', { position: slot.positionCode })}
        className={cn(
          'rounded-2xl p-1 outline-none transition focus-visible:ring-4 focus-visible:ring-white/60',
          !readOnly && 'cursor-grab active:cursor-grabbing',
          isDragging && 'opacity-30',
        )}
      >
        {member ? (
          <PlayerToken
            name={member.displayName}
            shirtNumber={member.shirtNumber}
            rating={rating}
            ratingPending={ratingPending}
            color={teamColor}
            captain={isCaptain}
            positionCode={slot.positionCode}
            highlighted={isOver}
          />
        ) : (
          <div className="flex w-[5.5rem] flex-col items-center">
            <div
              className={cn(
                'grid size-12 place-items-center rounded-full border-2 border-dashed font-display text-sm font-bold transition sm:size-13',
                isOver ? 'scale-110 border-white bg-white/30 text-white' : 'border-white/60 bg-black/20 text-white/85',
              )}
            >
              {readOnly ? slot.positionCode : <Plus className="size-5" />}
            </div>
            <div className="mt-1 rounded-md bg-black/40 px-1.5 py-0.5 font-display text-[11px] font-bold tracking-widest text-white">
              {slot.positionCode}
            </div>
          </div>
        )}
      </button>
    </div>
  );
}

function MemberChip({
  member,
  readOnly,
  children,
  order,
}: {
  member: TeamMember;
  readOnly: boolean;
  children?: ReactNode;
  order?: number;
}) {
  const { setNodeRef, listeners, attributes, isDragging } = useDraggable({
    id: memberDragId(member.id),
    disabled: readOnly,
  });
  return (
    <li
      className={cn(
        'flex items-center gap-2.5 rounded-xl border border-border bg-surface px-2.5 py-2 transition',
        isDragging && 'opacity-40',
      )}
    >
      <div
        ref={setNodeRef}
        {...listeners}
        {...attributes}
        className={cn('flex min-w-0 flex-1 items-center gap-2.5 outline-none', !readOnly && 'cursor-grab touch-none')}
      >
        {order != null && <span className="w-4 text-center text-xs font-bold text-subtle tabular">{order}</span>}
        <Avatar name={member.displayName} size="sm" />
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-medium">{member.displayName}</div>
          <div className="text-xs text-muted">
            {member.shirtNumber != null && <span className="mr-2">#{member.shirtNumber}</span>}
            <span className="font-semibold text-foreground">{formatRating(member.overallRating)}</span>
          </div>
        </div>
      </div>
      {children && <div className="flex shrink-0 items-center">{children}</div>}
    </li>
  );
}

function DropZone({ id, children, className }: { id: string; children: ReactNode; className?: string }) {
  const { setNodeRef, isOver } = useDroppable({ id });
  return (
    <div
      ref={setNodeRef}
      className={cn('rounded-2xl transition', isOver && 'bg-primary-soft ring-2 ring-primary ring-offset-2 ring-offset-background', className)}
    >
      {children}
    </div>
  );
}

const IconAction = ({ label, onClick, children }: { label: string; onClick: () => void; children: ReactNode }) => (
  <button
    type="button"
    onClick={onClick}
    title={label}
    aria-label={label}
    className="grid size-7 place-items-center rounded-lg text-subtle transition hover:bg-surface-2 hover:text-foreground [&_svg]:size-3.5"
  >
    {children}
  </button>
);

/** The lineup pitch with drag-and-drop between positions, substitutes and the rest of the squad. */
export function LineupBoard({ draft, lineup, members, teamColor, readOnly, onChange, onSlotClick, aside }: BoardProps) {
  const { t } = useTranslation();
  const [activeId, setActiveId] = useState<string | null>(null);
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 160, tolerance: 8 } }),
    useSensor(KeyboardSensor),
  );

  const byId = useMemo(() => new Map(members.map((m) => [m.id, m])), [members]);
  const savedRatings = useMemo(
    () => new Map(lineup.slots.map((slot) => [`${slot.slotIndex}:${slot.teamMemberId}`, slot.rating])),
    [lineup.slots],
  );

  const inLineup = new Set([...draft.slots.map((s) => s.memberId), ...draft.substituteIds].filter(Boolean));
  const bench = members.filter((m) => !inLineup.has(m.id)).sort((a, b) => b.overallRating - a.overallRating);
  const substitutes = draft.substituteIds.map((id) => byId.get(id)).filter((m): m is TeamMember => !!m);
  const activeMember = activeId ? byId.get(activeId) : undefined;

  const handleDragStart = ({ active }: DragStartEvent) => {
    const id = String(active.id);
    setActiveId(id.startsWith('member:') ? id.slice('member:'.length) : null);
  };

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    setActiveId(null);
    if (!over) return;
    const memberId = String(active.id).slice('member:'.length);
    if (!byId.has(memberId)) return;
    const target = String(over.id);

    if (target.startsWith('slot:')) onChange((d) => placeInSlot(d, memberId, Number(target.slice(5))));
    else if (target === SUBSTITUTES) onChange((d) => addSubstitute(d, memberId));
    else if (target === BENCH) onChange((d) => moveToBench(d, memberId));
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={pointerWithin}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragCancel={() => setActiveId(null)}
    >
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="mx-auto w-full max-w-[34rem]">
          <div className="pitch relative aspect-[68/100] w-full overflow-hidden rounded-[28px] border-4 border-white/10 shadow-pop">
            <PitchMarkings />
            {draft.slots.map((slot) => {
              const member = slot.memberId ? byId.get(slot.memberId) : undefined;
              const saved = savedRatings.get(`${slot.slotIndex}:${slot.memberId}`);
              return (
                <PitchSlot
                  key={slot.slotIndex}
                  slot={slot}
                  member={member}
                  rating={saved ?? member?.overallRating ?? null}
                  ratingPending={saved == null}
                  isCaptain={!!member && draft.captainId === member.id}
                  teamColor={teamColor}
                  readOnly={readOnly}
                  onClick={() => onSlotClick(slot)}
                />
              );
            })}
          </div>
        </div>

        <aside className="space-y-5">
          <section>
            <div className="mb-2 flex items-center justify-between">
              <h3 className="flex items-center gap-2 font-display text-lg font-bold tracking-wide uppercase">
                <Armchair className="size-4 text-primary" /> {t('lineups.substitutes')}
              </h3>
              <span className="text-xs text-muted tabular">
                {substitutes.length}/{MAX_SUBSTITUTES}
              </span>
            </div>
            <DropZone id={SUBSTITUTES} className="min-h-16 p-0.5">
              {substitutes.length ? (
                <ul className="space-y-1.5">
                  {substitutes.map((member, index) => (
                    <MemberChip key={member.id} member={member} readOnly={readOnly} order={index + 1}>
                      {!readOnly && (
                        <>
                          <IconAction label={t('lineups.moveUp')} onClick={() => onChange((d) => moveSubstitute(d, member.id, -1))}>
                            <ArrowUp />
                          </IconAction>
                          <IconAction label={t('lineups.moveDown')} onClick={() => onChange((d) => moveSubstitute(d, member.id, 1))}>
                            <ArrowDown />
                          </IconAction>
                          <IconAction label={t('lineups.toBench')} onClick={() => onChange((d) => moveToBench(d, member.id))}>
                            <UserRoundX />
                          </IconAction>
                        </>
                      )}
                    </MemberChip>
                  ))}
                </ul>
              ) : (
                <p className="rounded-xl border border-dashed border-border-strong px-3 py-4 text-center text-xs text-muted">
                  {readOnly ? t('lineups.noSubstitutes') : t('lineups.substitutesHint')}
                </p>
              )}
            </DropZone>
          </section>

          {!readOnly && (
            <section>
              <div className="mb-2 flex items-center justify-between">
                <h3 className="flex items-center gap-2 font-display text-lg font-bold tracking-wide uppercase">
                  <Users className="size-4 text-primary" /> {t('lineups.bench')}
                </h3>
                <span className="text-xs text-muted tabular">{bench.length}</span>
              </div>
              <p className="mb-2 text-xs text-muted">{t('lineups.benchHint')}</p>
              <DropZone id={BENCH} className="min-h-16 p-0.5">
                <ul className="scrollbar-thin max-h-80 space-y-1.5 overflow-y-auto pr-1">
                  {bench.map((member) => (
                    <MemberChip key={member.id} member={member} readOnly={readOnly}>
                      <IconAction label={t('lineups.toSubstitutes')} onClick={() => onChange((d) => addSubstitute(d, member.id))}>
                        <Armchair />
                      </IconAction>
                    </MemberChip>
                  ))}
                </ul>
              </DropZone>
            </section>
          )}

          {aside}
        </aside>
      </div>

      <DragOverlay dropAnimation={null}>
        {activeMember && (
          <PlayerToken
            name={activeMember.displayName}
            shirtNumber={activeMember.shirtNumber}
            rating={activeMember.overallRating}
            color={teamColor}
            dragging
          />
        )}
      </DragOverlay>
    </DndContext>
  );
}
