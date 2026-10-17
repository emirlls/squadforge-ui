import { useQueries } from '@tanstack/react-query';
import { CalendarDays, Shirt, Swords, Users, Vote } from 'lucide-react';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { Can } from '@/features/auth/components/Can';
import { useCurrentUser, usePermissions } from '@/features/auth/queries';
import { matchApi } from '@/features/matches/api';
import { MatchCard } from '@/features/matches/components/MatchCard';
import { matchKeys } from '@/features/matches/queries';
import type { MatchListInput, MatchSummary } from '@/features/matches/types';
import { isUpcoming } from '@/features/matches/utils';
import { pollApi } from '@/features/polls/api';
import { PollCard } from '@/features/polls/components/PollCard';
import { pollKeys } from '@/features/polls/queries';
import type { PollListInput, PollSummary } from '@/features/polls/types';
import { CreateTeamDialog } from '@/features/teams/components/CreateTeamDialog';
import { TeamCrest } from '@/features/teams/components/TeamCrest';
import { useMyTeams } from '@/features/teams/queries';
import { paths } from '@/shared/config/paths';
import { PollStatus, TeamRole } from '@/shared/domain/enums';
import { MatchPermissions, PollPermissions, TeamPermissions } from '@/shared/domain/permissions';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { parseApiDate } from '@/shared/lib/datetime';
import { Card } from '@/shared/ui/Card';
import { StatTile } from '@/shared/ui/StatTile';
import { EmptyState, PageHeader, SectionTitle, Skeleton } from '@/shared/ui/States';

const kickoffTime = (match: MatchSummary) => parseApiDate(match.kickoffAt)?.getTime() ?? Number.MAX_SAFE_INTEGER;

export default function DashboardPage() {
  const { t } = useTranslation();
  useDocumentTitle(t('nav.dashboard'));
  const user = useCurrentUser();
  const { has } = usePermissions();
  const teams = useMyTeams();
  const myTeams = useMemo(() => teams.data ?? [], [teams.data]);

  // Fixtures and open polls of every team, fetched in parallel and shared with the team pages' cache.
  const matchQueries = useQueries({
    queries: myTeams.map((team) => {
      const input: MatchListInput = { teamId: team.id, maxResultCount: 50 };
      return {
        queryKey: matchKeys.list(input),
        queryFn: () => matchApi.list(input),
        enabled: has(MatchPermissions.Default),
      };
    }),
  });
  const pollQueries = useQueries({
    queries: myTeams.map((team) => {
      const input: PollListInput = { status: PollStatus.Open, maxResultCount: 20 };
      return {
        queryKey: pollKeys.list(team.id, input),
        queryFn: () => pollApi.list(team.id, input),
        enabled: has(PollPermissions.Default),
      };
    }),
  });

  const upcoming = useMemo(() => {
    const seen = new Set<string>();
    const result: { match: MatchSummary; teamId: string }[] = [];
    matchQueries.forEach((query, i) => {
      for (const match of query.data?.items ?? []) {
        if (!isUpcoming(match.status) || seen.has(match.id)) continue;
        seen.add(match.id);
        result.push({ match, teamId: myTeams[i]!.id });
      }
    });
    return result.sort((a, b) => kickoffTime(a.match) - kickoffTime(b.match));
  }, [matchQueries, myTeams]);

  const openPolls = useMemo(
    () =>
      pollQueries
        .flatMap((query) => query.data?.items ?? [])
        .sort((a: PollSummary, b: PollSummary) => Number(a.hasVoted) - Number(b.hasVoted) || a.closesAt.localeCompare(b.closesAt)),
    [pollQueries],
  );
  const awaitingVote = openPolls.filter((p) => !p.hasVoted).length;
  const loadingLists = matchQueries.some((q) => q.isPending && q.fetchStatus !== 'idle');

  const name = user?.name || user?.userName || '';

  if (teams.isPending) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-16 w-1/2" />
        <div className="grid gap-3 sm:grid-cols-3">
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <PageHeader eyebrow={t('nav.dashboard')} title={t('dashboard.greeting', { name })} description={t('dashboard.subtitle')} />

      {myTeams.length === 0 ? (
        <EmptyState
          icon={<Shirt />}
          title={t('dashboard.noTeamsTitle')}
          description={t('dashboard.noTeamsText')}
          action={
            <Can permission={TeamPermissions.Create}>
              <CreateTeamDialog />
            </Can>
          }
        />
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-3">
            <StatTile label={t('dashboard.statTeams')} value={myTeams.length} icon={<Users />} />
            <StatTile label={t('dashboard.statMatches')} value={upcoming.length} icon={<CalendarDays />} />
            <StatTile
              label={t('dashboard.statPolls')}
              value={awaitingVote}
              icon={<Vote />}
              tone={awaitingVote > 0 ? 'warning' : 'default'}
            />
          </div>

          <section>
            <SectionTitle action={<Link to={paths.teams} className="text-sm font-medium text-primary hover:underline">{t('common.viewAll')}</Link>}>
              {t('dashboard.myTeams')}
            </SectionTitle>
            <div className="scrollbar-thin -mx-1 flex gap-3 overflow-x-auto px-1 pb-2">
              {myTeams.map((team) => (
                <Link
                  key={team.id}
                  to={paths.team(team.id)}
                  className="flex min-w-56 items-center gap-3 rounded-2xl border border-border bg-surface p-3 shadow-card transition hover:border-border-strong"
                >
                  <TeamCrest team={team} size="md" />
                  <div className="min-w-0">
                    <div className="truncate font-display text-lg font-bold tracking-wide uppercase">{team.name}</div>
                    <div className="text-xs text-muted">
                      {team.myRole === TeamRole.HeadCoach ? t('teams.headCoach') : t('enums.teamRole.1')} ·{' '}
                      {t('common.members', { count: team.memberCount })}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>

          <div className="grid gap-8 xl:grid-cols-[1.4fr_1fr]">
            <section>
              <SectionTitle>
                <span className="inline-flex items-center gap-2">
                  <Swords className="size-5 text-primary" /> {t('dashboard.upcomingMatches')}
                </span>
              </SectionTitle>
              {loadingLists ? (
                <div className="space-y-3">
                  <Skeleton className="h-28" />
                  <Skeleton className="h-28" />
                </div>
              ) : upcoming.length ? (
                <div className="space-y-3">
                  {upcoming.slice(0, 6).map(({ match, teamId }) => (
                    <MatchCard key={match.id} match={match} teamId={teamId} />
                  ))}
                </div>
              ) : (
                <Card className="p-6 text-center text-sm text-muted">{t('dashboard.noUpcoming')}</Card>
              )}
            </section>

            <section>
              <SectionTitle>
                <span className="inline-flex items-center gap-2">
                  <Vote className="size-5 text-primary" /> {t('dashboard.openPolls')}
                </span>
              </SectionTitle>
              {openPolls.length ? (
                <div className="space-y-3">
                  {openPolls.slice(0, 6).map((poll) => (
                    <PollCard key={poll.id} poll={poll} />
                  ))}
                </div>
              ) : (
                <Card className="p-6 text-center text-sm text-muted">{t('dashboard.noOpenPolls')}</Card>
              )}
            </section>
          </div>
        </>
      )}
    </div>
  );
}
