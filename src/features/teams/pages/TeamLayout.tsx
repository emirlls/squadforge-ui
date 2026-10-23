import {
  ArrowLeft,
  BarChart3,
  CalendarCheck,
  CalendarDays,
  Crown,
  LayoutGrid,
  MapPin,
  Megaphone,
  Settings,
  Target,
  Users,
  Vote,
} from 'lucide-react';
import { useMemo, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { NavLink, Outlet, useParams } from 'react-router';
import { useCurrentUser, usePermissions } from '@/features/auth/queries';
import { useCities } from '@/features/lookups/queries';
import { paths } from '@/shared/config/paths';
import {
  AttendancePollPermissions,
  BoardPermissions,
  LineupPermissions,
  MatchPermissions,
  PollPermissions,
  ScorePredictionPermissions,
  StatisticsPermissions,
  TeamPermissions,
} from '@/shared/domain/permissions';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { withAlpha } from '@/shared/lib/color';
import { cn } from '@/shared/lib/cn';
import { Badge } from '@/shared/ui/Badge';
import { ButtonLink } from '@/shared/ui/Button';
import { ErrorState, Skeleton } from '@/shared/ui/States';
import { TeamCrest } from '../components/TeamCrest';
import { TeamContext, type TeamContextValue } from '../context';
import { useTeam } from '../queries';

interface Tab {
  to: string;
  label: string;
  icon: ReactNode;
  end?: boolean;
  visible: boolean;
}

export default function TeamLayout() {
  const { t } = useTranslation();
  const { teamId = '' } = useParams();
  const team = useTeam(teamId);
  const user = useCurrentUser();
  const { has } = usePermissions();
  const { cityName } = useCities();
  useDocumentTitle(team.data?.name);

  const context = useMemo<TeamContextValue | null>(() => {
    if (!team.data) return null;
    const myMember = team.data.members.find((m) => m.userId === user?.id) ?? null;
    return { team: team.data, myMember, isHeadCoach: team.data.headCoachUserId === user?.id };
  }, [team.data, user?.id]);

  if (team.isPending) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-44" />
        <Skeleton className="h-10 w-2/3" />
        <div className="grid gap-4 sm:grid-cols-3">
          <Skeleton className="h-64" />
          <Skeleton className="h-64" />
          <Skeleton className="h-64" />
        </div>
      </div>
    );
  }

  if (team.isError || !context) {
    return (
      <div className="space-y-4">
        <ButtonLink to={paths.teams} variant="ghost" size="sm">
          <ArrowLeft /> {t('nav.teams')}
        </ButtonLink>
        <ErrorState error={team.error} onRetry={() => team.refetch()} />
      </div>
    );
  }

  const { team: data, isHeadCoach } = context;
  const coach = data.members.find((m) => m.userId === data.headCoachUserId);
  const place = [data.homeGround, cityName(data.cityCode)].filter(Boolean).join(' · ');

  const tabs: Tab[] = [
    { to: paths.team(teamId), label: t('teams.tabs.squad'), icon: <Users />, end: true, visible: true },
    {
      to: paths.teamLineups(teamId),
      label: t('teams.tabs.lineups'),
      icon: <LayoutGrid />,
      visible: has(LineupPermissions.Default),
    },
    { to: paths.teamPolls(teamId), label: t('teams.tabs.polls'), icon: <Vote />, visible: has(PollPermissions.Default) },
    {
      to: paths.teamMatches(teamId),
      label: t('teams.tabs.matches'),
      icon: <CalendarDays />,
      visible: has(MatchPermissions.Default),
    },
    {
      to: paths.teamAttendance(teamId),
      label: t('teams.tabs.attendance'),
      icon: <CalendarCheck />,
      visible: has(AttendancePollPermissions.Default),
    },
    {
      to: paths.teamPredictions(teamId),
      label: t('teams.tabs.predictions'),
      icon: <Target />,
      visible: has(ScorePredictionPermissions.Default),
    },
    {
      to: paths.teamBoard(teamId),
      label: t('teams.tabs.board'),
      icon: <Megaphone />,
      visible: has(BoardPermissions.Default),
    },
    {
      to: paths.teamStats(teamId),
      label: t('teams.tabs.stats'),
      icon: <BarChart3 />,
      visible: has(StatisticsPermissions.Default),
    },
    {
      to: paths.teamSettings(teamId),
      label: t('teams.tabs.settings'),
      icon: <Settings />,
      visible: isHeadCoach && has(TeamPermissions.Update),
    },
  ];

  return (
    <TeamContext.Provider value={context}>
      <section
        className="relative mb-6 overflow-hidden rounded-3xl border border-border"
        style={{
          background: `linear-gradient(115deg, ${withAlpha(data.primaryColor, 0.95, '#14532d')} 0%, ${withAlpha(
            data.secondaryColor ?? data.primaryColor,
            0.85,
            '#052e16',
          )} 100%)`,
        }}
      >
        <div className="absolute inset-0 bg-[repeating-linear-gradient(90deg,transparent_0_36px,rgba(255,255,255,0.05)_36px_72px)]" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/20 to-transparent" />
        <div className="relative flex flex-col gap-5 p-5 text-white sm:flex-row sm:items-end sm:p-7">
          <TeamCrest team={data} size="xl" className="ring-4 ring-white/20" />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              {data.shortName && (
                <span className="rounded-md bg-white/15 px-2 py-0.5 font-display text-sm font-bold tracking-widest">
                  {data.shortName}
                </span>
              )}
              {isHeadCoach && (
                <Badge className="bg-white/90 text-black">
                  <Crown /> {t('teams.headCoach')}
                </Badge>
              )}
            </div>
            <h1 className="mt-1 truncate font-display text-4xl font-extrabold tracking-wide uppercase sm:text-5xl">
              {data.name}
            </h1>
            <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-white/80">
              <span className="inline-flex items-center gap-1.5">
                <Users className="size-4" /> {t('common.members', { count: data.members.length })}
              </span>
              {coach && (
                <span className="inline-flex items-center gap-1.5">
                  <Crown className="size-4" /> {coach.displayName}
                </span>
              )}
              {place && (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="size-4" /> {place}
                </span>
              )}
            </div>
            {data.description && <p className="mt-3 line-clamp-2 max-w-2xl text-sm text-white/75">{data.description}</p>}
          </div>
        </div>
      </section>

      <nav className="scrollbar-thin -mx-4 mb-6 overflow-x-auto px-4 sm:mx-0 sm:px-0" aria-label={data.name}>
        <div className="inline-flex min-w-full gap-1 border-b border-border">
          {tabs
            .filter((tab) => tab.visible)
            .map((tab) => (
              <NavLink
                key={tab.to}
                to={tab.to}
                end={tab.end}
                className={({ isActive }) =>
                  cn(
                    '-mb-px inline-flex items-center gap-2 border-b-2 px-3.5 py-2.5 text-sm font-medium whitespace-nowrap transition [&_svg]:size-4',
                    isActive
                      ? 'border-primary text-foreground'
                      : 'border-transparent text-muted hover:border-border-strong hover:text-foreground',
                  )
                }
              >
                {tab.icon}
                {tab.label}
              </NavLink>
            ))}
        </div>
      </nav>

      <Outlet />
    </TeamContext.Provider>
  );
}
