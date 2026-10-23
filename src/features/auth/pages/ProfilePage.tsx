import { zodResolver } from '@hookform/resolvers/zod';
import { KeyRound, Palette, ShieldCheck, UserRound } from 'lucide-react';
import { useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';
import { MyPlayerCardSection } from '@/features/playerCards/components/MyPlayerCardSection';
import { ProfilePhotoPermissions, TeamPermissions } from '@/shared/domain/permissions';
import { supportedLanguages } from '@/shared/i18n';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { useTheme } from '@/shared/hooks/useTheme';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card, CardContent, CardHeader } from '@/shared/ui/Card';
import { Field, Input, Select } from '@/shared/ui/Form';
import { Segmented } from '@/shared/ui/Segmented';
import { ErrorState, PageHeader, Skeleton } from '@/shared/ui/States';
import { Can } from '../components/Can';
import { PasswordInput } from '../components/PasswordInput';
import { ProfilePhotoCard } from '../components/ProfilePhotoCard';
import {
  useChangePassword,
  useCurrentUser,
  usePermissions,
  useProfile,
  useServerTexts,
  useUpdateProfile,
} from '../queries';
import type { Profile } from '../types';
import { passwordSchema } from '../validation';

interface AccountValues {
  userName: string;
  email: string;
  name: string;
  surname: string;
  phoneNumber: string;
}

const toAccountValues = (profile: Profile): AccountValues => ({
  userName: profile.userName,
  email: profile.email,
  name: profile.name ?? '',
  surname: profile.surname ?? '',
  phoneNumber: profile.phoneNumber ?? '',
});

function AccountForm({ profile }: { profile: Profile }) {
  const { t } = useTranslation();
  const update = useUpdateProfile();
  const schema = useMemo(
    () =>
      z.object({
        userName: z.string().trim().min(1, t('validation.required')).max(256),
        email: z.email(t('validation.email')),
        name: z.string().trim().max(64),
        surname: z.string().trim().max(64),
        phoneNumber: z.string().trim().max(16),
      }),
    [t],
  );

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<AccountValues>({ resolver: zodResolver(schema), defaultValues: toAccountValues(profile) });

  useEffect(() => reset(toAccountValues(profile)), [profile, reset]);

  return (
    <form
      noValidate
      className="grid gap-4 sm:grid-cols-2"
      onSubmit={handleSubmit((values) =>
        update.mutate({
          ...values,
          name: values.name || null,
          surname: values.surname || null,
          phoneNumber: values.phoneNumber || null,
          concurrencyStamp: profile.concurrencyStamp,
        }),
      )}
    >
      <Field label={t('auth.userName')} error={errors.userName?.message}>
        <Input autoComplete="username" {...register('userName')} />
      </Field>
      <Field label={t('auth.email')} error={errors.email?.message}>
        <Input type="email" autoComplete="email" {...register('email')} />
      </Field>
      <Field label={t('profile.name')} error={errors.name?.message}>
        <Input autoComplete="given-name" {...register('name')} />
      </Field>
      <Field label={t('profile.surname')} error={errors.surname?.message}>
        <Input autoComplete="family-name" {...register('surname')} />
      </Field>
      <Field label={t('profile.phoneNumber')} error={errors.phoneNumber?.message}>
        <Input type="tel" autoComplete="tel" {...register('phoneNumber')} />
      </Field>
      <div className="flex items-end justify-end sm:col-span-2">
        <Button type="submit" disabled={!isDirty} loading={update.isPending}>
          {t('common.save')}
        </Button>
      </div>
    </form>
  );
}

function ChangePasswordForm() {
  const { t } = useTranslation();
  const change = useChangePassword();
  const schema = useMemo(
    () =>
      z
        .object({
          currentPassword: z.string().min(1, t('validation.required')),
          newPassword: passwordSchema(t),
          confirmPassword: z.string(),
        })
        .refine((v) => v.newPassword === v.confirmPassword, {
          path: ['confirmPassword'],
          message: t('validation.passwordsMismatch'),
        }),
    [t],
  );
  type Values = z.infer<typeof schema>;
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
  });

  return (
    <form
      noValidate
      className="space-y-4"
      onSubmit={handleSubmit(({ currentPassword, newPassword }) =>
        change.mutate({ currentPassword, newPassword }, { onSuccess: () => reset() }),
      )}
    >
      <Field label={t('profile.currentPassword')} error={errors.currentPassword?.message}>
        <PasswordInput autoComplete="current-password" {...register('currentPassword')} />
      </Field>
      <Field label={t('profile.newPassword')} error={errors.newPassword?.message} hint={t('auth.passwordHint')}>
        <PasswordInput autoComplete="new-password" {...register('newPassword')} />
      </Field>
      <Field label={t('profile.confirmNewPassword')} error={errors.confirmPassword?.message}>
        <PasswordInput autoComplete="new-password" {...register('confirmPassword')} />
      </Field>
      <div className="flex justify-end">
        <Button type="submit" loading={change.isPending}>
          {t('profile.changePassword')}
        </Button>
      </div>
    </form>
  );
}

function PermissionsCard() {
  const { t } = useTranslation();
  const user = useCurrentUser();
  const { granted } = usePermissions();
  const { data: texts } = useServerTexts();

  const groups = useMemo(() => {
    const result = new Map<string, string[]>();
    for (const [name, isGranted] of Object.entries(granted)) {
      if (!isGranted || !name.startsWith('SquadForge.')) continue;
      const group = name.split('.').slice(0, 2).join('.');
      result.set(group, [...(result.get(group) ?? []), name]);
    }
    return [...result.entries()];
  }, [granted]);

  const label = (name: string) => texts?.[`Permission:${name}`] ?? name;

  return (
    <Card>
      <CardHeader icon={<ShieldCheck />} title={t('profile.permissions')} description={t('profile.permissionsText')} />
      <CardContent className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-muted uppercase">{t('profile.roles')}</span>
          {user?.roles.map((role) => (
            <Badge key={role} tone="info">
              {role}
            </Badge>
          ))}
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {groups.map(([group, permissions]) => (
            <div key={group} className="rounded-xl border border-border bg-surface-2/60 p-3">
              <div className="mb-2 text-sm font-semibold">{label(group)}</div>
              <ul className="space-y-1">
                {permissions.map((permission) => (
                  <li key={permission} className="flex items-center gap-2 text-xs text-muted">
                    <span className="size-1.5 rounded-full bg-primary" />
                    {label(permission)}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

export default function ProfilePage() {
  const { t, i18n } = useTranslation();
  useDocumentTitle(t('profile.title'));
  const profile = useProfile();
  const { theme, setTheme } = useTheme();

  return (
    <div>
      <PageHeader title={t('profile.title')} description={t('profile.subtitle')} />
      {/* Flex shares like the grid's columns below, so the photo card lines up with them; without photos the
          player card takes the whole row. */}
      <div className="mb-6 flex flex-col gap-6 empty:hidden xl:flex-row xl:items-start">
        <Can permission={TeamPermissions.Default}>
          <MyPlayerCardSection className="min-w-0 xl:flex-[1.4]" />
        </Can>
        <Can permission={ProfilePhotoPermissions.Default}>
          <ProfilePhotoCard className="min-w-0 xl:flex-1" />
        </Can>
      </div>
      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <div className="space-y-6">
          <Card>
            <CardHeader icon={<UserRound />} title={t('profile.account')} />
            <CardContent>
              {profile.isPending ? (
                <div className="grid gap-4 sm:grid-cols-2">
                  {Array.from({ length: 4 }, (_, i) => (
                    <Skeleton key={i} className="h-16" />
                  ))}
                </div>
              ) : profile.isError ? (
                <ErrorState error={profile.error} onRetry={() => profile.refetch()} />
              ) : (
                <AccountForm profile={profile.data} />
              )}
            </CardContent>
          </Card>
          <PermissionsCard />
        </div>
        <div className="space-y-6">
          <Card>
            <CardHeader icon={<Palette />} title={t('profile.preferences')} />
            <CardContent className="space-y-4">
              <Field label={t('nav.language')}>
                <Select value={i18n.resolvedLanguage} onChange={(e) => void i18n.changeLanguage(e.target.value)}>
                  {supportedLanguages.map((language) => (
                    <option key={language.code} value={language.code}>
                      {language.label}
                    </option>
                  ))}
                </Select>
              </Field>
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm font-medium">{t('nav.theme')}</span>
                <Segmented
                  value={theme}
                  onChange={setTheme}
                  options={[
                    { value: 'light', label: t('nav.lightTheme') },
                    { value: 'dark', label: t('nav.darkTheme') },
                  ]}
                />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader icon={<KeyRound />} title={t('profile.changePassword')} />
            <CardContent>
              <ChangePasswordForm />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
