import { UserPlus } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { MemberMultiSelect } from '@/features/teams/components/MemberMultiSelect';
import type { TeamMember } from '@/features/teams/types';
import { useNow } from '@/shared/hooks/useNow';
import { parseApiDate } from '@/shared/lib/datetime';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card, CardContent, CardHeader } from '@/shared/ui/Card';
import { addableMembers } from '../model/candidates';
import { useAddPollCandidates } from '../queries';
import type { Poll } from '../types';

/** Head coach: members who are not candidates yet (mostly players who joined after the poll opened) can be added. */
export function AddCandidatesCard({ poll, members }: { poll: Poll; members: TeamMember[] }) {
  const { t } = useTranslation();
  const add = useAddPollCandidates(poll.id);
  const [selected, setSelected] = useState<string[]>([]);
  const now = useNow(15_000);

  const addable = addableMembers(poll, members);
  // A poll stays open until it is closed, but past its deadline the API refuses new candidates.
  const votingEnded = (parseApiDate(poll.closesAt)?.getTime() ?? 0) <= now;
  if (addable.length === 0 || votingEnded) return null;

  // A picked member may have become a candidate or left the team since (realtime refresh).
  const addableIds = new Set(addable.map((a) => a.member.id));
  const memberIds = selected.filter((id) => addableIds.has(id));

  return (
    <Card>
      <CardHeader
        icon={<UserPlus />}
        title={t('polls.addCandidatesTitle')}
        description={t(
          poll.restrictVotingToCandidates ? 'polls.addCandidatesTextVoters' : 'polls.addCandidatesText',
        )}
      />
      <CardContent className="space-y-4">
        <MemberMultiSelect
          options={addable.map(({ member, isNewcomer }) => ({
            id: member.id,
            name: member.displayName,
            rating: member.overallRating,
            badge: isNewcomer && <Badge tone="info">{t('polls.newcomer')}</Badge>,
          }))}
          selected={memberIds}
          onChange={setSelected}
        />
        <div className="flex justify-end">
          <Button
            disabled={memberIds.length === 0}
            loading={add.isPending}
            onClick={() => add.mutate(memberIds, { onSuccess: () => setSelected([]) })}
          >
            <UserPlus /> {t('polls.addCandidates')}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
