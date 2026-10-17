import { Crown, Trophy } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { PollQuestionType } from '@/shared/domain/enums';
import { cn } from '@/shared/lib/cn';
import { formatRating } from '@/shared/lib/format';
import { Card } from '@/shared/ui/Card';
import type { PollQuestionResult, PollResult } from '../types';

function QuestionResult({ question }: { question: PollQuestionResult }) {
  const { t } = useTranslation();
  const isAward = question.type === PollQuestionType.Award;
  const ranked = [...question.candidates].sort((a, b) => a.rank - b.rank);
  const maxVotes = Math.max(1, ...ranked.map((c) => c.voteCount));
  const winner = ranked.find((c) => c.isWinner);

  return (
    <Card className="overflow-hidden">
      <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
        <div className="min-w-0">
          <div className="truncate font-semibold">{question.title}</div>
          <div className="text-xs text-muted">{t(`enums.questionType.${question.type}`)}</div>
        </div>
        {winner && (
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-warning-soft px-3 py-1 text-sm font-semibold text-warning">
            <Trophy className="size-4" /> {winner.displayName}
          </span>
        )}
      </div>
      {ranked.length === 0 ? (
        <p className="px-4 py-6 text-center text-sm text-muted">{t('polls.noAnswer')}</p>
      ) : (
        <ol className="space-y-2.5 p-4">
          {ranked.map((candidate) => {
            const ratio = isAward ? candidate.voteCount / maxVotes : (candidate.averageScore ?? 0) / 10;
            return (
              <li key={candidate.teamMemberId} className="grid grid-cols-[1.75rem_1fr_auto] items-center gap-3">
                <span
                  className={cn(
                    'grid size-7 place-items-center rounded-lg font-display text-sm font-bold',
                    candidate.isWinner ? 'bg-warning text-black' : 'bg-surface-3 text-muted',
                  )}
                >
                  {candidate.isWinner ? <Crown className="size-3.5" /> : candidate.rank}
                </span>
                <div className="min-w-0">
                  <div className="flex items-center justify-between gap-2 text-sm">
                    <span className="truncate font-medium">{candidate.displayName}</span>
                  </div>
                  <div className="mt-1 h-2 overflow-hidden rounded-full bg-surface-3">
                    <div
                      className={cn(
                        'h-full rounded-full transition-[width] duration-700',
                        candidate.isWinner ? 'bg-gradient-to-r from-warning to-amber-300' : 'bg-gradient-to-r from-primary to-accent',
                      )}
                      style={{ width: `${Math.max(4, ratio * 100)}%` }}
                    />
                  </div>
                </div>
                <div className="text-right text-sm tabular">
                  {isAward ? (
                    <span className="font-semibold">{t('common.votes', { count: candidate.voteCount })}</span>
                  ) : (
                    <>
                      <span className="font-display text-lg font-bold">{formatRating(candidate.averageScore)}</span>
                      <span className="block text-[10px] text-subtle">{t('common.votes', { count: candidate.voteCount })}</span>
                    </>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </Card>
  );
}

export function PollResults({ result }: { result: PollResult }) {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {result.questions.map((question) => (
        <QuestionResult key={question.questionId} question={question} />
      ))}
    </div>
  );
}
