import { useTranslation } from 'react-i18next';
import { SquadMemberAvatar } from '@/features/teams/components/SquadMemberAvatar';
import { useTeamContext } from '@/features/teams/context';
import { formatDateTime, formatRelative } from '@/shared/lib/datetime';
import { cn } from '@/shared/lib/cn';
import { Badge } from '@/shared/ui/Badge';
import { Card } from '@/shared/ui/Card';
import { groupMembersByAnswer } from '../model/answers';
import type { AttendanceMember } from '../types';
import { answerStyles } from './answerStyles';

/** Who answered what: Var / Belki / Yok / Cevapsız columns with the squad photo of each member. */
export function AttendanceMemberGroups({ members }: { members: AttendanceMember[] }) {
  const { t } = useTranslation();
  const { myMember } = useTeamContext();
  const groups = groupMembersByAnswer(members).filter((group) => group.members.length > 0);

  if (groups.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-border-strong px-4 py-6 text-center text-sm text-muted">
        {t('attendance.noMembers')}
      </p>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {groups.map(({ key, members: answered }) => (
        <Card key={key} className="overflow-hidden">
          <h3 className="flex items-center justify-between gap-3 border-b border-border px-4 py-3 font-semibold">
            <span className="inline-flex items-center gap-2">
              <span className={cn('size-2.5 rounded-full', answerStyles[key].fill)} aria-hidden="true" />
              {t(`attendance.answers.${key}`)}
            </span>
            <span className="text-sm text-muted tabular">{answered.length}</span>
          </h3>
          <ul className="divide-y divide-border">
            {answered.map((member) => (
              <li key={member.teamMemberId} className="flex items-center gap-3 px-4 py-2.5">
                <SquadMemberAvatar
                  teamMemberId={member.teamMemberId}
                  name={member.displayName}
                  shirtNumber={member.shirtNumber}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="truncate text-sm font-medium">{member.displayName}</span>
                    {member.teamMemberId === myMember?.id && <Badge tone="outline">{t('common.you')}</Badge>}
                  </div>
                  {member.answeredAt && (
                    <time
                      dateTime={member.answeredAt}
                      title={formatDateTime(member.answeredAt)}
                      className="text-xs text-muted"
                    >
                      {t('attendance.answeredAt', { when: formatRelative(member.answeredAt) })}
                    </time>
                  )}
                </div>
                {member.shirtNumber != null && (
                  <span className="font-display text-sm font-bold text-muted tabular">
                    #{member.shirtNumber}
                  </span>
                )}
              </li>
            ))}
          </ul>
        </Card>
      ))}
    </div>
  );
}
