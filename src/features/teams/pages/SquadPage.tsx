import { LogOut } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { Can } from '@/features/auth/components/Can';
import { useCurrentUser } from '@/features/auth/queries';
import { InviteDialog } from '@/features/invitations/components/InviteDialog';
import { useRealtime } from '@/features/realtime/RealtimeProvider';
import { paths } from '@/shared/config/paths';
import { getPositionLine, TeamRole } from '@/shared/domain/enums';
import { TeamInvitationPermissions, TeamPermissions } from '@/shared/domain/permissions';
import { Button } from '@/shared/ui/Button';
import { useConfirm } from '@/shared/ui/ConfirmDialog';
import { Segmented } from '@/shared/ui/Segmented';
import { SectionTitle } from '@/shared/ui/States';
import { MemberDialog } from '../components/MemberDialog';
import { PlayerCard } from '../components/PlayerCard';
import { useTeamContext } from '../context';
import { memberCardView } from '../model/playerCard';
import { useLeaveTeam } from '../queries';
import type { TeamMember } from '../types';

type SortKey = 'rating' | 'position' | 'number' | 'name';

const sorters: Record<SortKey, (a: TeamMember, b: TeamMember) => number> = {
  rating: (a, b) => b.overallRating - a.overallRating,
  position: (a, b) => {
    const pa = a.bestPosition ?? a.primaryPosition ?? 99;
    const pb = b.bestPosition ?? b.primaryPosition ?? 99;
    return (pa === 99 ? 9 : getPositionLine(pa)) - (pb === 99 ? 9 : getPositionLine(pb)) || pa - pb;
  },
  number: (a, b) => (a.shirtNumber ?? 999) - (b.shirtNumber ?? 999),
  name: (a, b) => a.displayName.localeCompare(b.displayName),
};

export default function SquadPage() {
  const { t } = useTranslation();
  const { team, isHeadCoach, myMember } = useTeamContext();
  const user = useCurrentUser();
  const confirm = useConfirm();
  const navigate = useNavigate();
  const { leaveTeam: leaveRealtimeGroup } = useRealtime();
  const leave = useLeaveTeam(team.id);
  const [sort, setSort] = useState<SortKey>('rating');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const members = useMemo(() => [...team.members].sort(sorters[sort]), [team.members, sort]);
  const selected = team.members.find((m) => m.id === selectedId) ?? null;

  const handleLeave = async () => {
    if (
      await confirm({
        title: t('teams.squad.leaveTitle'),
        description: t('teams.squad.leaveText', { team: team.name }),
        confirmLabel: t('teams.squad.leave'),
        tone: 'danger',
      })
    ) {
      leave.mutate(undefined, {
        onSuccess: () => {
          void leaveRealtimeGroup(team.id);
          navigate(paths.teams, { replace: true });
        },
      });
    }
  };

  return (
    <div>
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <SectionTitle>
          {t('teams.squad.title')} <span className="text-muted">· {team.members.length}</span>
        </SectionTitle>
        <div className="flex flex-wrap items-center gap-2">
          <Segmented
            value={sort}
            onChange={setSort}
            ariaLabel={t('teams.squad.title')}
            options={[
              { value: 'rating', label: t('teams.squad.sortRating') },
              { value: 'position', label: t('teams.squad.sortPosition') },
              { value: 'number', label: t('teams.squad.sortNumber') },
              { value: 'name', label: t('teams.squad.sortName') },
            ]}
          />
          <Can permission={TeamInvitationPermissions.Create} when={isHeadCoach}>
            <InviteDialog team={team} />
          </Can>
          {myMember && myMember.role !== TeamRole.HeadCoach && (
            <Can permission={TeamPermissions.Default}>
              <Button variant="ghost" onClick={handleLeave} loading={leave.isPending}>
                <LogOut /> {t('teams.squad.leave')}
              </Button>
            </Can>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {members.map((member, index) => (
          <div key={member.id} className="animate-slide-up" style={{ animationDelay: `${Math.min(index, 12) * 30}ms` }}>
            <PlayerCard
              card={memberCardView(member)}
              teamColor={team.primaryColor}
              isMe={member.userId === user?.id}
              onClick={() => setSelectedId(member.id)}
            />
          </div>
        ))}
      </div>

      <MemberDialog
        team={team}
        member={selected}
        currentUserId={user?.id ?? null}
        isHeadCoach={isHeadCoach}
        onClose={() => setSelectedId(null)}
      />
    </div>
  );
}
