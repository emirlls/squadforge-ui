import { ImageIcon, Link2, ShieldAlert, Trash2, UserCog } from 'lucide-react';
import { useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { Can } from '@/features/auth/components/Can';
import { InvitationsPanel } from '@/features/invitations/components/InvitationsPanel';
import { paths } from '@/shared/config/paths';
import { TeamInvitationPermissions, TeamPermissions } from '@/shared/domain/permissions';
import { Button } from '@/shared/ui/Button';
import { Card, CardContent, CardHeader } from '@/shared/ui/Card';
import { useConfirm } from '@/shared/ui/ConfirmDialog';
import { EmptyState } from '@/shared/ui/States';
import { LOGO_MAX_SIZE_MB, LogoUploader } from '../components/LogoUploader';
import { TeamProfileForm } from '../components/TeamProfileForm';
import { useTeamContext } from '../context';
import { useDeleteTeam, useUpdateTeam } from '../queries';
import type { TeamProfileInput } from '../types';

const FORM_ID = 'team-settings-form';

export default function TeamSettingsPage() {
  const { t } = useTranslation();
  const { team, isHeadCoach } = useTeamContext();
  const update = useUpdateTeam(team.id);
  const deleteTeam = useDeleteTeam(team.id);
  const confirm = useConfirm();
  const navigate = useNavigate();
  const [dirty, setDirty] = useState(false);
  const onDirtyChange = useCallback((value: boolean) => setDirty(value), []);

  const defaults = useMemo<TeamProfileInput>(
    () => ({
      name: team.name,
      shortName: team.shortName,
      description: team.description,
      homeGround: team.homeGround,
      primaryColor: team.primaryColor,
      secondaryColor: team.secondaryColor,
      cityCode: team.cityCode,
    }),
    [
      team.name,
      team.shortName,
      team.description,
      team.homeGround,
      team.primaryColor,
      team.secondaryColor,
      team.cityCode,
    ],
  );

  if (!isHeadCoach) {
    return <EmptyState icon={<ShieldAlert />} title={t('pages.forbiddenTitle')} description={t('teams.settings.coachOnly')} />;
  }

  const handleDelete = async () => {
    if (
      await confirm({
        title: t('teams.settings.deleteTeamTitle'),
        description: t('teams.settings.deleteTeamText'),
        confirmLabel: t('teams.settings.deleteTeam'),
        tone: 'danger',
        requireText: team.name,
        requireTextLabel: t('teams.settings.deleteTeamConfirmLabel', { name: team.name }),
      })
    ) {
      deleteTeam.mutate(undefined, { onSuccess: () => navigate(paths.teams, { replace: true }) });
    }
  };

  return (
    <div className="grid gap-6 xl:grid-cols-[1.3fr_1fr]">
      <div className="space-y-6">
        <Card>
          <CardHeader
            icon={<UserCog />}
            title={t('teams.settings.profile')}
            description={t('teams.settings.profileText')}
            actions={
              <Button type="submit" form={FORM_ID} disabled={!dirty} loading={update.isPending}>
                {t('common.save')}
              </Button>
            }
          />
          <CardContent>
            <TeamProfileForm
              formId={FORM_ID}
              defaultValues={defaults}
              onDirtyChange={onDirtyChange}
              onSubmit={({ displayName: _ignored, ...input }) => update.mutate(input)}
            />
          </CardContent>
        </Card>

        <Can permission={TeamInvitationPermissions.Default}>
          <Card>
            <CardHeader icon={<Link2 />} title={t('invitations.title')} description={t('invitations.text')} />
            <CardContent>
              <InvitationsPanel team={team} />
            </CardContent>
          </Card>
        </Can>
      </div>

      <div className="space-y-6">
        <Card>
          <CardHeader
            icon={<ImageIcon />}
            title={t('teams.settings.logo')}
            description={t('common.imageHint', { size: LOGO_MAX_SIZE_MB })}
          />
          <CardContent>
            <LogoUploader team={team} />
          </CardContent>
        </Card>

        <Can permission={TeamPermissions.Delete}>
          <Card className="border-danger/30">
            <CardHeader
              icon={<Trash2 />}
              title={<span className="text-danger">{t('teams.settings.dangerZone')}</span>}
              description={t('teams.settings.deleteTeamText')}
            />
            <CardContent>
              <Button variant="danger" onClick={handleDelete} loading={deleteTeam.isPending}>
                <Trash2 /> {t('teams.settings.deleteTeam')}
              </Button>
            </CardContent>
          </Card>
        </Can>
      </div>
    </div>
  );
}
