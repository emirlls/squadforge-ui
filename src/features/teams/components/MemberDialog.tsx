import { zodResolver } from '@hookform/resolvers/zod';
import { Crown, Pencil, UserMinus } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';
import { usePermissions } from '@/features/auth/queries';
import { useLabels } from '@/features/lookups/queries';
import { allSkillAttributes, TeamRole, type PlayerPosition, type PreferredFoot } from '@/shared/domain/enums';
import { TeamPermissions } from '@/shared/domain/permissions';
import { formatDate } from '@/shared/lib/datetime';
import { Button } from '@/shared/ui/Button';
import { useConfirm } from '@/shared/ui/ConfirmDialog';
import { Dialog, DialogContent } from '@/shared/ui/Dialog';
import { Field, Input, Select } from '@/shared/ui/Form';
import { useRemoveMember, useTransferHeadCoach, useUpdateMember } from '../queries';
import type { Team, TeamMember } from '../types';
import { PlayerCard } from './PlayerCard';
import { SkillRadar } from './SkillRadar';

const FORM_ID = 'member-form';

function SkillBars({ member }: { member: TeamMember }) {
  const { t } = useTranslation();
  const labels = useLabels();
  const ratings = new Map(member.skillRatings.map((r) => [r.attribute, r]));
  return (
    <ul className="space-y-2">
      {allSkillAttributes.map((attribute) => {
        const rating = ratings.get(attribute);
        const value = rating?.value ?? 0;
        return (
          <li key={attribute} className="grid grid-cols-[6.5rem_1fr_3rem] items-center gap-3 text-sm">
            <span className="truncate text-muted">{labels.skill(attribute)}</span>
            <span className="h-2 overflow-hidden rounded-full bg-surface-3">
              <span
                className="block h-full rounded-full bg-gradient-to-r from-primary to-accent transition-[width] duration-500"
                style={{ width: `${value * 10}%`, opacity: rating?.voteCount ? 1 : 0.35 }}
              />
            </span>
            <span className="text-right tabular">
              <span className="font-semibold">{rating ? value.toFixed(1) : '–'}</span>
              <span className="block text-[10px] text-subtle">{t('teams.squad.votes', { count: rating?.voteCount ?? 0 })}</span>
            </span>
          </li>
        );
      })}
    </ul>
  );
}

function MemberForm({ team, member, onSaved }: { team: Team; member: TeamMember; onSaved: () => void }) {
  const { t } = useTranslation();
  const labels = useLabels();
  const update = useUpdateMember(team.id);

  const schema = useMemo(
    () =>
      z.object({
        displayName: z
          .string()
          .trim()
          .min(1, t('validation.required'))
          .max(64, t('validation.maxLength', { count: 64 })),
        shirtNumber: z
          .string()
          .refine(
            (v) => v === '' || (/^\d{1,2}$/.test(v) && Number(v) >= 1 && Number(v) <= 99),
            t('validation.range', { min: 1, max: 99 }),
          ),
        primaryPosition: z.string(),
        secondaryPosition: z.string(),
        preferredFoot: z.string(),
      }),
    [t],
  );
  type Values = z.infer<typeof schema>;

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      displayName: member.displayName,
      shirtNumber: member.shirtNumber?.toString() ?? '',
      primaryPosition: member.primaryPosition?.toString() ?? '',
      secondaryPosition: member.secondaryPosition?.toString() ?? '',
      preferredFoot: member.preferredFoot?.toString() ?? '',
    },
  });

  const toEnum = <T extends number>(value: string) => (value ? (Number(value) as T) : null);

  return (
    <form
      id={FORM_ID}
      noValidate
      className="grid gap-4 sm:grid-cols-2"
      onSubmit={handleSubmit((values) =>
        update.mutate(
          {
            memberId: member.id,
            input: {
              displayName: values.displayName.trim(),
              shirtNumber: values.shirtNumber === '' ? null : Number(values.shirtNumber),
              primaryPosition: toEnum<PlayerPosition>(values.primaryPosition),
              secondaryPosition: toEnum<PlayerPosition>(values.secondaryPosition),
              preferredFoot: toEnum<PreferredFoot>(values.preferredFoot),
            },
          },
          { onSuccess: onSaved },
        ),
      )}
    >
      <Field label={t('teams.squad.displayName')} error={errors.displayName?.message} className="sm:col-span-2">
        <Input {...register('displayName')} />
      </Field>
      <Field label={t('teams.squad.shirtNumber')} error={errors.shirtNumber?.message}>
        <Input type="number" min={1} max={99} inputMode="numeric" {...register('shirtNumber')} />
      </Field>
      <Field label={t('teams.squad.preferredFoot')}>
        <Select {...register('preferredFoot')}>
          <option value="">{t('common.notSet')}</option>
          {labels.preferredFeet.map((foot) => (
            <option key={foot.value} value={foot.value}>
              {foot.displayName}
            </option>
          ))}
        </Select>
      </Field>
      <Field label={t('teams.squad.primaryPosition')}>
        <Select {...register('primaryPosition')}>
          <option value="">{t('common.notSet')}</option>
          {labels.positions.map((position) => (
            <option key={position.value} value={position.value}>
              {position.code} · {position.displayName}
            </option>
          ))}
        </Select>
      </Field>
      <Field label={t('teams.squad.secondaryPosition')}>
        <Select {...register('secondaryPosition')}>
          <option value="">{t('common.notSet')}</option>
          {labels.positions.map((position) => (
            <option key={position.value} value={position.value}>
              {position.code} · {position.displayName}
            </option>
          ))}
        </Select>
      </Field>
    </form>
  );
}

export function MemberDialog({
  team,
  member,
  currentUserId,
  isHeadCoach,
  onClose,
}: {
  team: Team;
  member: TeamMember | null;
  currentUserId: string | null;
  isHeadCoach: boolean;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const labels = useLabels();
  const { has } = usePermissions();
  const confirm = useConfirm();
  const [editing, setEditing] = useState(false);
  const removeMember = useRemoveMember(team.id);
  const transfer = useTransferHeadCoach(team.id);

  const close = () => {
    setEditing(false);
    onClose();
  };

  if (!member) return null;

  const isSelf = member.userId === currentUserId;
  const canEdit = has(TeamPermissions.Update) && (isSelf || isHeadCoach);
  const canManage = has(TeamPermissions.ManageMembers) && isHeadCoach && member.role !== TeamRole.HeadCoach;

  const handleRemove = async () => {
    if (
      await confirm({
        title: t('teams.squad.removeTitle', { name: member.displayName }),
        description: t('teams.squad.removeText'),
        confirmLabel: t('teams.squad.remove'),
        tone: 'danger',
      })
    ) {
      removeMember.mutate(member.id, { onSuccess: close });
    }
  };

  const handleTransfer = async () => {
    if (
      await confirm({
        title: t('teams.squad.makeHeadCoachTitle', { name: member.displayName }),
        description: t('teams.squad.makeHeadCoachText'),
        confirmLabel: t('teams.squad.makeHeadCoach'),
      })
    ) {
      transfer.mutate(member.id, { onSuccess: close });
    }
  };

  const info: [string, string][] = [
    [t('teams.squad.bestPosition'), labels.position(member.bestPosition) || '–'],
    [t('teams.squad.primaryPosition'), labels.position(member.primaryPosition) || '–'],
    [t('teams.squad.secondaryPosition'), labels.position(member.secondaryPosition) || '–'],
    [t('teams.squad.preferredFoot'), labels.foot(member.preferredFoot) || '–'],
    [t('teams.squad.shirtNumber'), member.shirtNumber?.toString() ?? '–'],
    [t('teams.squad.joinedAt'), formatDate(member.joinedAt)],
  ];

  return (
    <Dialog open onOpenChange={(open) => !open && close()}>
      <DialogContent
        size="xl"
        title={member.displayName}
        description={editing ? t('teams.squad.editCardText') : t('teams.squad.ratingExplanation')}
        footer={
          // Distinct keys: without them React reuses the clicked "edit" <button> as the submit button, and the
          // browser then submits the form as the default action of that same click.
          editing ? (
            <>
              <Button key="cancel" variant="secondary" onClick={() => setEditing(false)}>
                {t('common.cancel')}
              </Button>
              <Button key="save" type="submit" form={FORM_ID}>
                {t('common.save')}
              </Button>
            </>
          ) : (
            <>
              {canManage && (
                <>
                  <Button variant="danger-ghost" onClick={handleRemove} loading={removeMember.isPending}>
                    <UserMinus /> {t('teams.squad.remove')}
                  </Button>
                  <Button variant="secondary" onClick={handleTransfer} loading={transfer.isPending}>
                    <Crown /> {t('teams.squad.makeHeadCoach')}
                  </Button>
                </>
              )}
              {canEdit && (
                <Button key="edit" onClick={() => setEditing(true)}>
                  <Pencil /> {t('teams.squad.editCard')}
                </Button>
              )}
            </>
          )
        }
      >
        <div className="grid gap-6 md:grid-cols-[15rem_1fr]">
          {/* While editing on a phone the form matters more than the card. */}
          <div className={editing ? 'hidden space-y-4 md:block' : 'space-y-4'}>
            <PlayerCard member={member} teamColor={team.primaryColor} isMe={isSelf} className="pointer-events-none" />
          </div>
          {editing ? (
            <MemberForm team={team} member={member} onSaved={() => setEditing(false)} />
          ) : (
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="flex flex-col items-center gap-2">
                <SkillRadar ratings={member.skillRatings} color={team.primaryColor ?? undefined} />
              </div>
              <div className="space-y-5">
                <SkillBars member={member} />
                <dl className="grid grid-cols-2 gap-3 rounded-xl border border-border bg-surface-2/60 p-3 text-sm">
                  {info.map(([label, value]) => (
                    <div key={label}>
                      <dt className="text-xs text-muted">{label}</dt>
                      <dd className="font-medium">{value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
