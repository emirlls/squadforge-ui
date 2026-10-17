import { ImagePlus, Trash2, UploadCloud } from 'lucide-react';
import { useRef, useState, type DragEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/shared/lib/cn';
import { Button } from '@/shared/ui/Button';
import { useDeleteTeamLogo, useUploadTeamLogo } from '../queries';
import type { Team } from '../types';
import { TeamCrest } from './TeamCrest';

/** Mirrors TeamLogoConstants and the accepted image types on the API. */
const MAX_SIZE_MB = 2;
const ACCEPTED_TYPES = ['image/png', 'image/jpeg', 'image/webp'];

export function LogoUploader({ team }: { team: Team }) {
  const { t } = useTranslation();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const upload = useUploadTeamLogo(team.id);
  const remove = useDeleteTeamLogo(team.id);

  const handleFile = (file: File | undefined) => {
    if (!file) return;
    if (!ACCEPTED_TYPES.includes(file.type)) {
      setError(t('teams.settings.logoUnsupported'));
      return;
    }
    if (file.size > MAX_SIZE_MB * 1024 * 1024) {
      setError(t('teams.settings.logoTooLarge', { size: MAX_SIZE_MB }));
      return;
    }
    setError(null);
    upload.mutate(file);
  };

  const onDrop = (event: DragEvent) => {
    event.preventDefault();
    setDragging(false);
    handleFile(event.dataTransfer.files[0]);
  };

  return (
    <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
      <TeamCrest team={team} size="xl" />
      <div className="flex-1 space-y-3">
        <div
          role="button"
          tabIndex={0}
          onClick={() => inputRef.current?.click()}
          onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && inputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          className={cn(
            'flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed px-4 py-6 text-center transition',
            dragging ? 'border-primary bg-primary-soft' : 'border-border-strong hover:border-primary hover:bg-surface-2',
          )}
        >
          {upload.isPending ? (
            <UploadCloud className="size-7 animate-bounce text-primary" />
          ) : (
            <ImagePlus className="size-7 text-muted" />
          )}
          <span className="text-sm font-medium">{t('teams.settings.logoDrop')}</span>
          <span className="text-xs text-muted">{t('teams.settings.logoText', { size: MAX_SIZE_MB })}</span>
          <input
            ref={inputRef}
            type="file"
            accept={ACCEPTED_TYPES.join(',')}
            className="hidden"
            onChange={(e) => {
              handleFile(e.target.files?.[0]);
              e.target.value = '';
            }}
          />
        </div>
        {error && <p className="text-xs font-medium text-danger">{error}</p>}
        {team.logoUrl && (
          <Button variant="danger-ghost" size="sm" loading={remove.isPending} onClick={() => remove.mutate()}>
            <Trash2 /> {t('teams.settings.logoRemove')}
          </Button>
        )}
      </div>
    </div>
  );
}
