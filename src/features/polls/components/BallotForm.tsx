import { Send, Trophy } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { PollQuestionType } from '@/shared/domain/enums';
import { cn } from '@/shared/lib/cn';
import { Avatar } from '@/shared/ui/Avatar';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { ScorePicker } from '@/shared/ui/ScorePicker';
import { useSubmitBallot } from '../queries';
import type { Poll, PollAnswer, PollCandidate, PollQuestion } from '../types';

type Scores = Record<string, Record<string, number | null>>;
type Picks = Record<string, string | null>;

const initialState = (poll: Poll) => {
  const scores: Scores = {};
  const picks: Picks = {};
  for (const answer of poll.myAnswers) {
    const question = poll.questions.find((q) => q.id === answer.questionId);
    if (!question) continue;
    if (question.type === PollQuestionType.Award) picks[question.id] = answer.candidateMemberId;
    else (scores[question.id] ??= {})[answer.candidateMemberId] = answer.score;
  }
  return { scores, picks };
};

function QuestionHeader({ question, index }: { question: PollQuestion; index: number }) {
  const { t } = useTranslation();
  const subtitle =
    question.type === PollQuestionType.Award ? t('enums.questionType.2') : `${t(`enums.questionType.${question.type}`)} · 1-10`;
  return (
    <div className="flex items-center gap-3 border-b border-border px-4 py-3">
      <span className="grid size-8 place-items-center rounded-lg bg-primary-soft font-display text-sm font-bold text-primary">
        {index + 1}
      </span>
      <div className="min-w-0 flex-1">
        <div className="truncate font-semibold">{question.title}</div>
        <div className="text-xs text-muted">{subtitle}</div>
      </div>
      {question.type === PollQuestionType.Award && (
        <Badge tone="warning">
          <Trophy /> {t('polls.pickOne')}
        </Badge>
      )}
    </div>
  );
}

const CandidateLabel = ({ candidate }: { candidate: PollCandidate }) => (
  <div className="flex min-w-0 items-center gap-2.5">
    <Avatar name={candidate.displayName} size="sm" />
    <span className="min-w-0">
      <span className="block truncate text-sm font-medium">{candidate.displayName}</span>
      {candidate.shirtNumber != null && <span className="block text-xs text-subtle">#{candidate.shirtNumber}</span>}
    </span>
  </div>
);

/** One card per question: 1-10 scores per candidate, or a single pick for awards. Self-votes are not offered. */
export function BallotForm({ poll, myMemberId }: { poll: Poll; myMemberId: string | null }) {
  const { t } = useTranslation();
  const submit = useSubmitBallot(poll.id);
  const initial = useMemo(() => initialState(poll), [poll]);
  const [scores, setScores] = useState<Scores>(initial.scores);
  const [picks, setPicks] = useState<Picks>(initial.picks);

  const candidates = poll.candidates.filter((c) => c.teamMemberId !== myMemberId);
  const hasVoted = poll.myAnswers.length > 0;

  const answers: PollAnswer[] = [
    ...Object.entries(picks)
      .filter((entry): entry is [string, string] => !!entry[1])
      .map(([questionId, candidateMemberId]) => ({ questionId, candidateMemberId, score: null })),
    ...Object.entries(scores).flatMap(([questionId, byCandidate]) =>
      Object.entries(byCandidate)
        .filter((entry): entry is [string, number] => entry[1] != null)
        .map(([candidateMemberId, score]) => ({ questionId, candidateMemberId, score })),
    ),
  ];

  const answeredQuestions = poll.questions.filter((q) =>
    q.type === PollQuestionType.Award ? !!picks[q.id] : Object.values(scores[q.id] ?? {}).some((s) => s != null),
  ).length;

  return (
    <div className="space-y-4">
      {poll.questions
        .slice()
        .sort((a, b) => a.order - b.order)
        .map((question, index) => (
          <Card key={question.id} className="overflow-hidden">
            <QuestionHeader question={question} index={index} />
            {question.type === PollQuestionType.Award ? (
              <div className="grid gap-2 p-4 sm:grid-cols-2 lg:grid-cols-3">
                {candidates.map((candidate) => {
                  const selected = picks[question.id] === candidate.teamMemberId;
                  return (
                    <button
                      key={candidate.teamMemberId}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() =>
                        setPicks((p) => ({ ...p, [question.id]: selected ? null : candidate.teamMemberId }))
                      }
                      className={cn(
                        'flex items-center justify-between gap-2 rounded-xl border p-2.5 text-left transition',
                        selected
                          ? 'border-warning bg-warning-soft ring-2 ring-warning/40'
                          : 'border-border hover:border-border-strong hover:bg-surface-2',
                      )}
                    >
                      <CandidateLabel candidate={candidate} />
                      {selected && <Trophy className="size-4 shrink-0 text-warning" />}
                    </button>
                  );
                })}
              </div>
            ) : (
              <ul className="divide-y divide-border">
                {candidates.map((candidate) => (
                  <li
                    key={candidate.teamMemberId}
                    className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <CandidateLabel candidate={candidate} />
                    <ScorePicker
                      label={`${question.title} · ${candidate.displayName}`}
                      value={scores[question.id]?.[candidate.teamMemberId] ?? null}
                      onChange={(score) =>
                        setScores((s) => ({
                          ...s,
                          [question.id]: { ...s[question.id], [candidate.teamMemberId]: score },
                        }))
                      }
                    />
                  </li>
                ))}
              </ul>
            )}
          </Card>
        ))}

      <div className="glass sticky bottom-4 z-10 flex items-center justify-between gap-3 rounded-2xl border border-border p-3 shadow-pop">
        <div className="px-1 text-sm">
          <span className="font-semibold tabular">
            {answeredQuestions}/{poll.questions.length}
          </span>{' '}
          <span className="text-muted">{t('polls.questions').toLocaleLowerCase()}</span>
        </div>
        <Button onClick={() => submit.mutate(answers)} disabled={answers.length === 0} loading={submit.isPending}>
          <Send /> {hasVoted ? t('polls.updateBallot') : t('polls.submitBallot')}
        </Button>
      </div>
    </div>
  );
}
