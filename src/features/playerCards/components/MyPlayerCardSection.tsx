import { IdCard, Shirt, Vote } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { SkillRadar } from '@/features/teams/components/SkillRadar';
import { TeamCrest } from '@/features/teams/components/TeamCrest';
import { hasSkillVotes } from '@/features/teams/model/playerCard';
import { paths } from '@/shared/config/paths';
import { cn } from '@/shared/lib/cn';
import { formatRating } from '@/shared/lib/format';
import { ButtonLink } from '@/shared/ui/Button';
import { Card, CardContent, CardHeader } from '@/shared/ui/Card';
import { EmptyState, ErrorState, Skeleton } from '@/shared/ui/States';
import { useMyPlayerCard } from '../queries';
import type { PlayerCardData, PlayerCardTeam } from '../types';
import { OverallPlayerCard } from './OverallPlayerCard';
import { SharePlayerCardButton } from './SharePlayerCardButton';

const CARD_LAYOUT = 'grid gap-6 sm:grid-cols-[13rem_1fr] sm:items-center';

/** Where the overall rating comes from: the rating and the votes in each team, linking to its squad. */
function TeamBreakdown({ teams }: { teams: PlayerCardTeam[] }) {
  const { t } = useTranslation();
  return (
    <div>
      <h4 className="mb-2 text-xs font-semibold tracking-wide text-muted uppercase">
        {t('playerCards.byTeam')}
      </h4>
      <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border">
        {teams.map((team) => (
          <li key={team.teamId}>
            <Link
              to={paths.team(team.teamId)}
              className="flex items-center gap-3 px-3 py-2.5 transition hover:bg-surface-2 focus-visible:bg-surface-2"
            >
              <TeamCrest team={team} size="sm" />
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-medium">{team.name}</div>
                <div className="truncate text-xs text-muted">
                  {t(`enums.teamRole.${team.role}`)}
                  {team.shirtNumber != null && ` · #${team.shirtNumber}`}
                </div>
              </div>
              <div className="shrink-0 text-right">
                <div
                  className={cn(
                    'font-display text-lg leading-none font-bold tabular',
                    !team.voteCount && 'text-subtle',
                  )}
                >
                  {formatRating(team.overallRating)}
                </div>
                <div className="mt-1 text-[11px] text-subtle">
                  {t('common.votes', { count: team.voteCount })}
                </div>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function PlayerCardOverview({ card }: { card: PlayerCardData }) {
  const { t } = useTranslation();

  return (
    <div className="space-y-6">
      <div className={CARD_LAYOUT}>
        <OverallPlayerCard card={card} className="mx-auto max-w-[15rem]" />
        {card.teams.length === 0 ? (
          <EmptyState
            icon={<Shirt />}
            title={t('playerCards.noTeamsTitle')}
            description={t('playerCards.noTeamsText')}
            action={
              <ButtonLink to={paths.teams} variant="secondary">
                {t('nav.teams')}
              </ButtonLink>
            }
            className="py-8"
          />
        ) : hasSkillVotes(card.skillRatings) ? (
          <div className="flex justify-center">
            <SkillRadar ratings={card.skillRatings} />
          </div>
        ) : (
          <EmptyState
            icon={<Vote />}
            title={t('playerCards.notRatedTitle')}
            description={t('playerCards.notRatedText')}
            className="py-8"
          />
        )}
      </div>
      {card.teams.length > 0 && <TeamBreakdown teams={card.teams} />}
    </div>
  );
}

/** The user's overall card from the skill polls of all their teams, with the radar and the per-team breakdown. */
export function MyPlayerCardSection({ className }: { className?: string }) {
  const { t } = useTranslation();
  const card = useMyPlayerCard();

  return (
    <Card className={className}>
      <CardHeader
        icon={<IdCard />}
        title={t('playerCards.title')}
        description={t('playerCards.explanation')}
        actions={card.data && <SharePlayerCardButton card={card.data} />}
      />
      <CardContent>
        {card.isPending ? (
          <div className={CARD_LAYOUT}>
            <Skeleton className="mx-auto h-72 w-full max-w-[15rem] rounded-[22px]" />
            <Skeleton className="h-60" />
          </div>
        ) : card.isError ? (
          <ErrorState error={card.error} onRetry={() => card.refetch()} />
        ) : (
          <PlayerCardOverview card={card.data} />
        )}
      </CardContent>
    </Card>
  );
}
