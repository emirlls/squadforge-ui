import { UserPlus } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { Team } from '@/features/teams/types';
import { Button } from '@/shared/ui/Button';
import { Dialog, DialogContent, DialogTrigger } from '@/shared/ui/Dialog';
import { InvitationsPanel } from './InvitationsPanel';

export function InviteDialog({ team }: { team: Team }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <UserPlus /> {t('teams.squad.invite')}
        </Button>
      </DialogTrigger>
      {open && (
        <DialogContent size="lg" title={t('invitations.title')} description={t('invitations.text')}>
          <InvitationsPanel team={team} />
        </DialogContent>
      )}
    </Dialog>
  );
}
