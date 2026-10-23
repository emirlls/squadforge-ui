import { CalendarCheck, ChevronRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { usePermissions } from '@/features/auth/queries';
import type { Match } from '@/features/matches/types';
import { useTeamContext } from '@/features/teams/context';
import { paths } from '@/shared/config/paths';
import { AttendancePollPermissions } from '@/shared/domain/permissions';
import { useNow } from '@/shared/hooks/useNow';
import { formatRelative } from '@/shared/lib/datetime';
import { ButtonLink } from '@/shared/ui/Button';
import { Card, CardContent, CardHeader } from '@/shared/ui/Card';
import { currentPoll } from '../model/answers';
import { isEligibleMatch } from '../model/pollForm';
import { useAttendancePolls } from '../queries';
import { AnswerButtons } from './AnswerButtons';
import { AttendanceTally } from './AttendanceTally';
import { CreateAttendancePollDialog } from './CreateAttendancePollDialog';

/**
 * Match page: the team's attendance poll for the match with the caller's answer, or for the head coach of an
 * upcoming match without one, a shortcut to open it. Nothing otherwise.
 */
export function MatchAttendanceCard({ match }: { match: Match }) {
  const { t } = useTranslation();
  const { team, isHeadCoach } = useTeamContext();
  const { has } = usePermissions();
  const now = useNow();
  const polls = useAttendancePolls(team.id, { matchId: match.id, maxResultCount: 10 });

  const poll = currentPoll(polls.data?.items ?? []);
  const canOpen = isHeadCoach && has(AttendancePollPermissions.Create) && isEligibleMatch(match, now);
  if (polls.isPending || (!poll && !canOpen)) return null;

  return (
    <Card>
      <CardHeader
        icon={<CalendarCheck />}
        title={t('attendance.title')}
        description={
          poll ? `${poll.title} · ${formatRelative(poll.startsAt)}` : t('attendance.matchCardText')
        }
        actions={
          poll && (
            <ButtonLink
              to={paths.teamAttendancePoll(team.id, poll.id)}
              variant="ghost"
              size="sm"
              className="-mr-2"
            >
              {t('common.details')} <ChevronRight />
            </ButtonLink>
          )
        }
      />
      <CardContent className="space-y-3">
        {poll ? (
          <>
            <AttendanceTally counts={poll.counts} />
            {poll.canRespond && has(AttendancePollPermissions.Respond) && <AnswerButtons poll={poll} />}
          </>
        ) : (
          <CreateAttendancePollDialog team={team} matchId={match.id} size="sm" />
        )}
      </CardContent>
    </Card>
  );
}
