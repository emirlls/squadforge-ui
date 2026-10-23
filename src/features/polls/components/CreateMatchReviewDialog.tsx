import { Plus, Trophy, X } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { useLabels } from '@/features/lookups/queries';
import type { Match } from '@/features/matches/types';
import { MemberMultiSelect } from '@/features/teams/components/MemberMultiSelect';
import type { Team } from '@/features/teams/types';
import { paths } from '@/shared/config/paths';
import { allAwardTypes, MatchAwardType, MatchSide, PollQuestionType } from '@/shared/domain/enums';
import { useNow } from '@/shared/hooks/useNow';
import { fromDateTimeLocalInput, hoursFromNowInput, toDateTimeLocalInput } from '@/shared/lib/datetime';
import { cn } from '@/shared/lib/cn';
import { Button } from '@/shared/ui/Button';
import { Dialog, DialogContent, DialogTrigger } from '@/shared/ui/Dialog';
import { Field, Input, Textarea } from '@/shared/ui/Form';
import { Switch } from '@/shared/ui/Switch';
import { useCreateMatchReview } from '../queries';
import type { MatchReviewQuestionInput } from '../types';

/** PollConstants.MaxQuestions */
const MAX_QUESTIONS = 10;
const DEFAULT_AWARDS: MatchAwardType[] = [MatchAwardType.ManOfTheMatch, MatchAwardType.Fastest, MatchAwardType.MostAmbitious];

/** Post-match survey for the caller's side of a played match. */
export function CreateMatchReviewDialog({ match, team }: { match: Match; team: Team }) {
  const { t } = useTranslation();
  const labels = useLabels();
  const navigate = useNavigate();
  const create = useCreateMatchReview(match.id);
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [closesAt, setClosesAt] = useState('');
  const [awards, setAwards] = useState<MatchAwardType[]>(DEFAULT_AWARDS);
  const [performance, setPerformance] = useState(true);
  const [customAwards, setCustomAwards] = useState<string[]>([]);
  const [customDraft, setCustomDraft] = useState('');
  const [candidates, setCandidates] = useState<string[]>([]);
  const [restrict, setRestrict] = useState(true);

  const sheet = match.mySide === MatchSide.Away ? match.awayTeamSheet : match.homeTeamSheet;

  const reset = () => {
    const opponent = match.mySide === MatchSide.Away ? match.homeTeam.name : match.awayTeam?.name;
    setTitle(`${t('polls.newReview')} · ${opponent ?? ''}`.trim());
    setDescription('');
    setClosesAt(hoursFromNowInput(48));
    setAwards(DEFAULT_AWARDS);
    setPerformance(true);
    setCustomAwards([]);
    setCustomDraft('');
    setCandidates(sheet.length ? sheet.map((p) => p.teamMemberId) : team.members.map((m) => m.id));
    setRestrict(true);
  };

  const questions: MatchReviewQuestionInput[] = [
    ...awards.map((awardType) => ({ type: PollQuestionType.Award, awardType, title: null })),
    ...customAwards.map((custom) => ({ type: PollQuestionType.Award, awardType: MatchAwardType.Custom, title: custom })),
    ...(performance ? [{ type: PollQuestionType.PerformanceRating, awardType: null, title: null }] : []),
  ];

  const now = useNow(15_000);
  const closesAtIso = fromDateTimeLocalInput(closesAt);
  const tooMany = questions.length > MAX_QUESTIONS;
  const valid =
    !!title.trim() &&
    !!closesAtIso &&
    new Date(closesAtIso).getTime() > now &&
    questions.length > 0 &&
    !tooMany &&
    candidates.length >= 2;

  const addCustom = () => {
    const value = customDraft.trim();
    if (value && !customAwards.includes(value)) setCustomAwards((c) => [...c, value]);
    setCustomDraft('');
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
          <Trophy /> {t('matches.createReview')}
        </Button>
      </DialogTrigger>
      {open && (
        <DialogContent
          size="lg"
          title={t('polls.newReviewTitle')}
          description={t('polls.newReviewText')}
          dismissible={!create.isPending}
          footer={
            <>
              <Button variant="secondary" onClick={() => setOpen(false)}>
                {t('common.cancel')}
              </Button>
              <Button
                disabled={!valid}
                loading={create.isPending}
                onClick={() =>
                  closesAtIso &&
                  create.mutate(
                    {
                      title: title.trim(),
                      description: description.trim() || null,
                      closesAt: closesAtIso,
                      questions,
                      candidateMemberIds: candidates,
                      restrictVotingToCandidates: restrict,
                    },
                    {
                      onSuccess: (poll) => {
                        setOpen(false);
                        navigate(paths.poll(poll.teamId, poll.id));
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
            <div className="grid gap-4 sm:grid-cols-[1fr_14rem]">
              <Field label={t('polls.pollTitle')}>
                <Input value={title} maxLength={128} onChange={(e) => setTitle(e.target.value)} />
              </Field>
              <Field label={t('polls.closesAt')}>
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

            <Field
              label={`${t('polls.questions')} · ${questions.length}/${MAX_QUESTIONS}`}
              error={tooMany ? t('polls.maxQuestions', { count: MAX_QUESTIONS }) : undefined}
            >
              <div className="space-y-3">
                <div className="flex flex-wrap gap-1.5">
                  {allAwardTypes.map((award) => {
                    const active = awards.includes(award);
                    return (
                      <button
                        key={award}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setAwards((c) => (active ? c.filter((a) => a !== award) : [...c, award]))}
                        className={cn(
                          'inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-medium transition',
                          active
                            ? 'border-warning bg-warning-soft text-warning'
                            : 'border-border text-muted hover:border-border-strong',
                        )}
                      >
                        <Trophy className="size-3.5" /> {labels.award(award)}
                      </button>
                    );
                  })}
                </div>
                {customAwards.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {customAwards.map((custom) => (
                      <span
                        key={custom}
                        className="inline-flex items-center gap-1 rounded-full border border-warning bg-warning-soft py-1.5 pr-1.5 pl-3 text-sm font-medium text-warning"
                      >
                        {custom}
                        <button
                          type="button"
                          aria-label={t('common.delete')}
                          className="grid size-5 place-items-center rounded-full hover:bg-warning/20"
                          onClick={() => setCustomAwards((c) => c.filter((x) => x !== custom))}
                        >
                          <X className="size-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
                <div className="flex gap-2">
                  <Input
                    value={customDraft}
                    maxLength={128}
                    placeholder={t('polls.customAwardPlaceholder')}
                    onChange={(e) => setCustomDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addCustom();
                      }
                    }}
                  />
                  <Button variant="secondary" onClick={addCustom} disabled={!customDraft.trim()}>
                    <Plus /> {t('polls.addCustomAward')}
                  </Button>
                </div>
                <Switch checked={performance} onCheckedChange={setPerformance} label={t('polls.performanceRating')} />
              </div>
            </Field>

            <Field label={t('polls.candidates')} hint={t('polls.candidatesHintReview')}>
              <div>
                <MemberMultiSelect
                  options={team.members.map((m) => ({ id: m.id, name: m.displayName, rating: m.overallRating }))}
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
