import { Plus } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { useRealtime } from '@/features/realtime/RealtimeProvider';
import { paths } from '@/shared/config/paths';
import { Button } from '@/shared/ui/Button';
import { Dialog, DialogContent, DialogTrigger } from '@/shared/ui/Dialog';
import { useCreateTeam } from '../queries';
import { TeamProfileForm } from './TeamProfileForm';

const FORM_ID = 'create-team-form';

export function CreateTeamDialog({ trigger }: { trigger?: ReactNode }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const createTeam = useCreateTeam();
  const navigate = useNavigate();
  const { joinTeam } = useRealtime();

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger ?? (
          <Button>
            <Plus /> {t('teams.create')}
          </Button>
        )}
      </DialogTrigger>
      {open && (
        <DialogContent
          size="lg"
          title={t('teams.createTitle')}
          description={t('teams.createDescription')}
          dismissible={!createTeam.isPending}
          footer={
            <>
              <Button variant="secondary" onClick={() => setOpen(false)}>
                {t('common.cancel')}
              </Button>
              <Button type="submit" form={FORM_ID} loading={createTeam.isPending}>
                {t('teams.create')}
              </Button>
            </>
          }
        >
          <TeamProfileForm
            formId={FORM_ID}
            withDisplayName
            onSubmit={(input) =>
              createTeam.mutate(input, {
                onSuccess: (team) => {
                  setOpen(false);
                  void joinTeam(team.id);
                  navigate(paths.team(team.id));
                },
              })
            }
          />
        </DialogContent>
      )}
    </Dialog>
  );
}
