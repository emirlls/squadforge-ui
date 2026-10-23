import { UserPlus } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { MemberMultiSelect } from '@/features/teams/components/MemberMultiSelect';
import { memberOption } from '@/features/teams/model/memberOption';
import type { Team } from '@/features/teams/types';
import { Button } from '@/shared/ui/Button';
import { Dialog, DialogContent, DialogTrigger } from '@/shared/ui/Dialog';
import { uninvitedMembers } from '../model/answers';
import { useAddAttendanceInvitees } from '../queries';
import type { AttendancePoll } from '../types';

/** Head coach: asks squad members a selected-players poll left out (e.g. players who joined since). */
export function AddInviteesDialog({ poll, team }: { poll: AttendancePoll; team: Team }) {
  const { t } = useTranslation();
  const add = useAddAttendanceInvitees(poll.id);
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);

  const addable = uninvitedMembers(poll, team.members);
  if (addable.length === 0) return null;

  // A picked member may have been asked or have left the team since (realtime refresh).
  const addableIds = new Set(addable.map((m) => m.id));
  const memberIds = selected.filter((id) => addableIds.has(id));

  return (
    <Dialog
      open={open}
      onOpenChange={(value) => {
        if (value) setSelected([]);
        setOpen(value);
      }}
    >
      <DialogTrigger asChild>
        <Button variant="secondary">
          <UserPlus /> {t('attendance.addInvitees')}
        </Button>
      </DialogTrigger>
      {open && (
        <DialogContent
          size="lg"
          title={t('attendance.addInviteesTitle')}
          description={t('attendance.addInviteesText')}
          dismissible={!add.isPending}
          footer={
            <>
              <Button variant="secondary" onClick={() => setOpen(false)}>
                {t('common.cancel')}
              </Button>
              <Button
                disabled={memberIds.length === 0}
                loading={add.isPending}
                onClick={() => add.mutate(memberIds, { onSuccess: () => setOpen(false) })}
              >
                <UserPlus /> {t('attendance.addInvitees')}
              </Button>
            </>
          }
        >
          <MemberMultiSelect
            options={addable.map(memberOption)}
            selected={memberIds}
            onChange={setSelected}
            color={team.primaryColor}
          />
        </DialogContent>
      )}
    </Dialog>
  );
}
