import { ArrowUpRight, Crown, MapPin, Users } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { useCities } from '@/features/lookups/queries';
import { paths } from '@/shared/config/paths';
import { TeamRole } from '@/shared/domain/enums';
import { withAlpha } from '@/shared/lib/color';
import { Badge } from '@/shared/ui/Badge';
import type { TeamSummary } from '../types';
import { TeamCrest } from './TeamCrest';

export const TeamCard = ({ team }: { team: TeamSummary }) => {
  const { t } = useTranslation();
  const { cityName } = useCities();
  const isCoach = team.myRole === TeamRole.HeadCoach;
  const city = cityName(team.cityCode);

  return (
    <Link
      to={paths.team(team.id)}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-card transition hover:-translate-y-0.5 hover:border-border-strong hover:shadow-pop"
    >
      <div
        className="h-20"
        style={{
          background: `linear-gradient(120deg, ${withAlpha(team.primaryColor, 0.9)} 0%, ${withAlpha(
            team.secondaryColor ?? team.primaryColor,
            0.7,
          )} 100%)`,
        }}
      >
        <div className="h-full w-full bg-[repeating-linear-gradient(90deg,transparent_0_22px,rgba(255,255,255,0.06)_22px_44px)]" />
      </div>
      <div className="relative px-5 pb-5">
        <TeamCrest team={team} size="lg" className="-mt-8 ring-4 ring-surface" />
        <ArrowUpRight className="absolute top-3 right-4 size-5 text-subtle transition group-hover:text-primary" />
        <h3 className="mt-3 truncate font-display text-2xl font-extrabold tracking-wide uppercase">{team.name}</h3>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          {isCoach ? (
            <Badge tone="success">
              <Crown /> {t('teams.headCoach')}
            </Badge>
          ) : (
            <Badge>{t('enums.teamRole.1')}</Badge>
          )}
          <Badge tone="outline">
            <Users /> {t('common.members', { count: team.memberCount })}
          </Badge>
          {city && (
            <Badge tone="outline">
              <MapPin /> {city}
            </Badge>
          )}
        </div>
      </div>
    </Link>
  );
};
