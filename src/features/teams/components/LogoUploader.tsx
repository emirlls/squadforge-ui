import { Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/shared/ui/Button';
import { ImageDropZone } from '@/shared/ui/ImageDropZone';
import { useDeleteTeamLogo, useUploadTeamLogo } from '../queries';
import type { Team } from '../types';
import { TeamCrest } from './TeamCrest';

/** Mirrors TeamLogoConstants on the API. */
export const LOGO_MAX_SIZE_MB = 2;

export function LogoUploader({ team }: { team: Team }) {
  const { t } = useTranslation();
  const upload = useUploadTeamLogo(team.id);
  const remove = useDeleteTeamLogo(team.id);

  return (
    <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
      <TeamCrest team={team} size="xl" />
      <div className="flex-1 space-y-3">
        <ImageDropZone
          label={t('teams.settings.logoDrop')}
          maxSizeMb={LOGO_MAX_SIZE_MB}
          busy={upload.isPending}
          onFile={(file) => upload.mutate(file)}
        />
        {team.logoUrl && (
          <Button variant="danger-ghost" size="sm" loading={remove.isPending} onClick={() => remove.mutate()}>
            <Trash2 /> {t('teams.settings.logoRemove')}
          </Button>
        )}
      </div>
    </div>
  );
}
