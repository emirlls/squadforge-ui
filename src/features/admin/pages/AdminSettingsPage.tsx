import { ShieldCheck, ToggleRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { usePermission } from '@/features/auth/queries';
import { FeatureSettingPermissions } from '@/shared/domain/permissions';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { Card, CardContent, CardHeader } from '@/shared/ui/Card';
import { ErrorState, PageHeader, Skeleton } from '@/shared/ui/States';
import { Switch } from '@/shared/ui/Switch';
import { useFeatureSettings, useUpdateFeatureSettings } from '../queries';

/** Platform administration of the feature switches (SquadForge.FeatureSettings.*). */
export default function AdminSettingsPage() {
  const { t } = useTranslation();
  useDocumentTitle(t('admin.settings.title'));
  const canUpdate = usePermission(FeatureSettingPermissions.Update);
  const settings = useFeatureSettings();
  const update = useUpdateFeatureSettings();
  // While saving, the switch already shows the requested position.
  const shown = update.isPending && update.variables ? update.variables : settings.data;

  return (
    <div>
      <PageHeader
        eyebrow={
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="size-3.5" /> {t('nav.administration')}
          </span>
        }
        title={t('admin.settings.title')}
        description={t('admin.settings.subtitle')}
      />

      {settings.isPending ? (
        <Skeleton className="h-44 max-w-2xl" />
      ) : settings.isError ? (
        <ErrorState error={settings.error} onRetry={() => settings.refetch()} />
      ) : (
        <Card className="max-w-2xl">
          <CardHeader
            icon={<ToggleRight />}
            title={t('admin.settings.features')}
            description={t('admin.settings.featuresText')}
          />
          <CardContent className="space-y-4">
            <div className="rounded-2xl border border-border bg-surface-2/60 p-4">
              <Switch
                checked={!!shown?.profilePhotosEnabled}
                onCheckedChange={(checked) => update.mutate({ ...settings.data, profilePhotosEnabled: checked })}
                disabled={!canUpdate || update.isPending}
                label={t('admin.settings.profilePhotos')}
                description={t('admin.settings.profilePhotosText')}
              />
            </div>
            {!canUpdate && <p className="text-xs text-muted">{t('admin.settings.readOnly')}</p>}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
