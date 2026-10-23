import { CalendarPlus } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { useMatches } from '@/features/matches/queries';
import type { MatchSummary } from '@/features/matches/types';
import { opponentFor } from '@/features/matches/utils';
import { MemberMultiSelect } from '@/features/teams/components/MemberMultiSelect';
import { memberOption } from '@/features/teams/model/memberOption';
import type { Team } from '@/features/teams/types';
import { paths } from '@/shared/config/paths';
import { useNow } from '@/shared/hooks/useNow';
import { formatWeekdayDateTime, toDateTimeLocalInput } from '@/shared/lib/datetime';
import { Button, type ButtonProps } from '@/shared/ui/Button';
import { Dialog, DialogContent, DialogTrigger } from '@/shared/ui/Dialog';
import { Field, Input, Select, Textarea } from '@/shared/ui/Form';
import { Segmented } from '@/shared/ui/Segmented';
import { Skeleton } from '@/shared/ui/States';
import {
  DESCRIPTION_MAX_LENGTH,
  eligibleMatches,
  emptyAttendanceForm,
  latestStart,
  needsStartTime,
  TITLE_MAX_LENGTH,
  toCreateInput,
  validateAttendanceForm,
  type AttendanceFormState,
} from '../model/pollForm';
import { useCreateAttendancePoll } from '../queries';

/**
 * Head coach: asks the whole team or picked players about an upcoming match (preselected when `matchId` is given)
 * or a game of the team's own.
 */
export function CreateAttendancePollDialog({
  team,
  matchId,
  size,
}: {
  team: Team;
  matchId?: string;
  size?: ButtonProps['size'];
}) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const create = useCreateAttendancePoll(team.id);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<AttendanceFormState>(() => emptyAttendanceForm(''));
  const [submitted, setSubmitted] = useState(false);
  const now = useNow(15_000);
  // Same query as the matches tab's "upcoming" list, so it is usually cached already.
  const matches = useMatches({ teamId: team.id, skipCount: 0, maxResultCount: 100 }, open);

  const eligible = eligibleMatches(matches.data?.items ?? [], now);
  const match = form.target === 'match' ? eligible.find((m) => m.id === form.matchId) : undefined;
  const errors = validateAttendanceForm(form, match, t, now);
  const valid = Object.keys(errors).length === 0;

  const set = <K extends keyof AttendanceFormState>(key: K, value: AttendanceFormState[K]) =>
    setForm((current) => ({ ...current, [key]: value }));

  const matchLabel = (option: MatchSummary) =>
    `${opponentFor(option, team.id)?.name ?? t('matches.awaitingOpponent')} · ${
      option.kickoffAt ? formatWeekdayDateTime(option.kickoffAt) : t('matches.kickoffTbd')
    }`;

  const submit = () => {
    setSubmitted(true);
    if (!valid) return;
    create.mutate(toCreateInput(form, match), {
      onSuccess: (poll) => {
        setOpen(false);
        navigate(paths.teamAttendancePoll(team.id, poll.id));
      },
    });
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(value) => {
        if (value) {
          setForm(emptyAttendanceForm(t('attendance.defaultTitle'), matchId));
          setSubmitted(false);
        }
        setOpen(value);
      }}
    >
      <DialogTrigger asChild>
        <Button size={size}>
          <CalendarPlus /> {t('attendance.create')}
        </Button>
      </DialogTrigger>
      {open && (
        <DialogContent
          size="lg"
          title={t('attendance.create')}
          description={t('attendance.createText')}
          dismissible={!create.isPending}
          footer={
            <>
              <Button variant="secondary" onClick={() => setOpen(false)}>
                {t('common.cancel')}
              </Button>
              <Button onClick={submit} loading={create.isPending}>
                <CalendarPlus /> {t('common.create')}
              </Button>
            </>
          }
        >
          <div className="space-y-5">
            <Field label={t('attendance.pollTitle')} error={submitted ? errors.title : undefined}>
              <Input
                value={form.title}
                maxLength={TITLE_MAX_LENGTH}
                onChange={(e) => set('title', e.target.value)}
              />
            </Field>
            <Field
              label={t('attendance.description')}
              optional
              optionalLabel={t('common.optional')}
              error={submitted ? errors.description : undefined}
            >
              <Textarea
                value={form.description}
                maxLength={DESCRIPTION_MAX_LENGTH}
                rows={2}
                placeholder={t('attendance.descriptionPlaceholder')}
                onChange={(e) => set('description', e.target.value)}
              />
            </Field>

            <Field
              label={t('attendance.target')}
              hint={form.target === 'free' ? t('attendance.targetFreeHint') : undefined}
            >
              <div>
                <Segmented
                  ariaLabel={t('attendance.target')}
                  value={form.target}
                  onChange={(target) =>
                    setForm((current) => ({
                      ...current,
                      target,
                      matchId: current.matchId || eligible[0]?.id || '',
                    }))
                  }
                  options={[
                    { value: 'match', label: t('attendance.targetMatch') },
                    { value: 'free', label: t('attendance.targetFree') },
                  ]}
                />
              </div>
            </Field>

            {form.target === 'match' && (
              <Field
                label={t('attendance.match')}
                error={submitted ? errors.matchId : undefined}
                hint={
                  match?.kickoffAt
                    ? t('attendance.kickoffUsed', { when: formatWeekdayDateTime(match.kickoffAt) })
                    : undefined
                }
              >
                {matches.isPending ? (
                  <Skeleton className="h-10" />
                ) : eligible.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-border-strong px-3 py-3 text-sm text-muted">
                    {t('attendance.noEligibleMatches')}
                  </p>
                ) : (
                  <Select value={form.matchId} onChange={(e) => set('matchId', e.target.value)}>
                    <option value="" disabled>
                      {t('attendance.chooseMatch')}
                    </option>
                    {eligible.map((option) => (
                      <option key={option.id} value={option.id}>
                        {matchLabel(option)}
                      </option>
                    ))}
                  </Select>
                )}
              </Field>
            )}

            {needsStartTime(form, match) && (
              <Field
                label={t('attendance.startsAt')}
                hint={t('attendance.startsAtHint')}
                error={submitted ? errors.startsAt : undefined}
                className="sm:w-1/2"
              >
                <Input
                  type="datetime-local"
                  value={form.startsAt}
                  min={toDateTimeLocalInput(new Date(now))}
                  max={toDateTimeLocalInput(new Date(latestStart(now)))}
                  onChange={(e) => set('startsAt', e.target.value)}
                />
              </Field>
            )}

            <Field
              label={t('attendance.audience')}
              hint={t(
                form.audience === 'team' ? 'attendance.wholeTeamHint' : 'attendance.selectedPlayersHint',
              )}
              error={submitted ? errors.memberIds : undefined}
            >
              <div>
                <Segmented
                  ariaLabel={t('attendance.audience')}
                  value={form.audience}
                  onChange={(audience) => set('audience', audience)}
                  options={[
                    { value: 'team', label: t('attendance.wholeTeam') },
                    { value: 'selected', label: t('attendance.selectedPlayers') },
                  ]}
                />
              </div>
            </Field>
            {form.audience === 'selected' && (
              <MemberMultiSelect
                options={team.members.map(memberOption)}
                selected={form.memberIds}
                onChange={(ids) => set('memberIds', ids)}
                color={team.primaryColor}
              />
            )}
          </div>
        </DialogContent>
      )}
    </Dialog>
  );
}
