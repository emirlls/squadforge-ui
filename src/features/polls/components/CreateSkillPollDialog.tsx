import { Sparkles } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { useLabels } from '@/features/lookups/queries';
import { MemberMultiSelect } from '@/features/teams/components/MemberMultiSelect';
import type { Team } from '@/features/teams/types';
import { paths } from '@/shared/config/paths';
import { allSkillAttributes, SkillAttribute } from '@/shared/domain/enums';
import { useNow } from '@/shared/hooks/useNow';
import { formatDate, fromDateTimeLocalInput, hoursFromNowInput, toDateTimeLocalInput } from '@/shared/lib/datetime';
import { cn } from '@/shared/lib/cn';
import { Button } from '@/shared/ui/Button';
import { Dialog, DialogContent, DialogTrigger } from '@/shared/ui/Dialog';
import { Field, Input, Textarea } from '@/shared/ui/Form';
import { Switch } from '@/shared/ui/Switch';
import { useCreateSkillAssessment } from '../queries';

/** PollConstants.MinDurationMinutes */
const MIN_DURATION_MS = 5 * 60_000;
const DEFAULT_ATTRIBUTES = allSkillAttributes.filter((a) => a !== SkillAttribute.Goalkeeping);

export function CreateSkillPollDialog({ team }: { team: Team }) {
  const { t } = useTranslation();
  const labels = useLabels();
  const navigate = useNavigate();
  const create = useCreateSkillAssessment(team.id);
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [closesAt, setClosesAt] = useState('');
  const [candidates, setCandidates] = useState<string[]>([]);
  const [attributes, setAttributes] = useState<SkillAttribute[]>(DEFAULT_ATTRIBUTES);
  const [restrict, setRestrict] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const reset = () => {
    setTitle(`${t('polls.newSkill')} · ${formatDate(new Date())}`);
    setDescription('');
    setClosesAt(hoursFromNowInput(48));
    setCandidates(team.members.map((m) => m.id));
    setAttributes(DEFAULT_ATTRIBUTES);
    setRestrict(false);
    setSubmitted(false);
  };

  const now = useNow(15_000);
  const closesAtIso = fromDateTimeLocalInput(closesAt);
  const errors = {
    title: !title.trim() ? t('validation.required') : title.length > 128 ? t('validation.maxLength', { count: 128 }) : undefined,
    closesAt: !closesAtIso || new Date(closesAtIso).getTime() < now + MIN_DURATION_MS ? t('validation.future') : undefined,
    candidates: candidates.length < (restrict ? 2 : 1) ? t('validation.selectAtLeast', { count: restrict ? 2 : 1 }) : undefined,
    attributes: attributes.length === 0 ? t('validation.selectAtLeast', { count: 1 }) : undefined,
  };
  const valid = !Object.values(errors).some(Boolean);

  const submit = () => {
    setSubmitted(true);
    if (!valid || !closesAtIso) return;
    create.mutate(
      {
        title: title.trim(),
        description: description.trim() || null,
        closesAt: closesAtIso,
        candidateMemberIds: candidates,
        attributes,
        restrictVotingToCandidates: restrict,
      },
      {
        onSuccess: (poll) => {
          setOpen(false);
          navigate(paths.poll(team.id, poll.id));
        },
      },
    );
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(value) => {
        if (value) reset();
        setOpen(value);
      }}
    >
      <DialogTrigger asChild>
        <Button>
          <Sparkles /> {t('polls.newSkill')}
        </Button>
      </DialogTrigger>
      {open && (
        <DialogContent
          size="lg"
          title={t('polls.newSkillTitle')}
          description={t('polls.newSkillText')}
          dismissible={!create.isPending}
          footer={
            <>
              <Button variant="secondary" onClick={() => setOpen(false)}>
                {t('common.cancel')}
              </Button>
              <Button onClick={submit} loading={create.isPending}>
                {t('common.create')}
              </Button>
            </>
          }
        >
          <div className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-[1fr_14rem]">
              <Field label={t('polls.pollTitle')} error={submitted ? errors.title : undefined}>
                <Input value={title} maxLength={128} onChange={(e) => setTitle(e.target.value)} />
              </Field>
              <Field label={t('polls.closesAt')} error={submitted ? errors.closesAt : undefined}>
                <Input
                  type="datetime-local"
                  value={closesAt}
                  min={toDateTimeLocalInput(new Date())}
                  onChange={(e) => setClosesAt(e.target.value)}
                />
              </Field>
            </div>
            <Field label={t('polls.description')} optional optionalLabel={t('common.optional')}>
              <Textarea value={description} maxLength={512} rows={2} onChange={(e) => setDescription(e.target.value)} />
            </Field>

            <Field label={t('polls.attributes')} error={submitted ? errors.attributes : undefined}>
              <div className="flex flex-wrap gap-1.5">
                {allSkillAttributes.map((attribute) => {
                  const active = attributes.includes(attribute);
                  return (
                    <button
                      key={attribute}
                      type="button"
                      aria-pressed={active}
                      onClick={() =>
                        setAttributes((current) =>
                          active ? current.filter((a) => a !== attribute) : [...current, attribute].sort((a, b) => a - b),
                        )
                      }
                      className={cn(
                        'rounded-full border px-3 py-1.5 text-sm font-medium transition',
                        active ? 'border-primary bg-primary-soft text-primary' : 'border-border text-muted hover:border-border-strong',
                      )}
                    >
                      {labels.skill(attribute)}
                    </button>
                  );
                })}
              </div>
            </Field>

            <Field label={t('polls.candidates')} error={submitted ? errors.candidates : undefined}>
              <div>
                <MemberMultiSelect
                  options={team.members.map((m) => ({
                    id: m.id,
                    name: m.displayName,
                    hint: labels.positionCode(m.bestPosition ?? m.primaryPosition),
                    rating: m.overallRating,
                  }))}
                  selected={candidates}
                  onChange={setCandidates}
                />
              </div>
            </Field>

            <Switch
              checked={restrict}
              onCheckedChange={setRestrict}
              label={t('polls.restrictVoting')}
              description={t('polls.restrictVotingHint')}
            />
          </div>
        </DialogContent>
      )}
    </Dialog>
  );
}
