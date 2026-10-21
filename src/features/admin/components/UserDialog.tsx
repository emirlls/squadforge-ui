import { zodResolver } from '@hookform/resolvers/zod';
import { Check } from 'lucide-react';
import { useMemo } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';
import { PasswordInput } from '@/features/auth/components/PasswordInput';
import { usePermission } from '@/features/auth/queries';
import { passwordSchema } from '@/features/auth/validation';
import { IdentityPermissions } from '@/shared/domain/permissions';
import { cn } from '@/shared/lib/cn';
import { Button } from '@/shared/ui/Button';
import { Dialog, DialogContent } from '@/shared/ui/Dialog';
import { Field, FormError, Input } from '@/shared/ui/Form';
import { Skeleton } from '@/shared/ui/States';
import { Switch } from '@/shared/ui/Switch';
import { useAssignableRoles, useCreateUser, useUpdateUser, useUserRoles } from '../queries';
import type { IdentityRole, IdentityUser } from '../types';

const FORM_ID = 'identity-user-form';

const RolePicker = ({
  roles,
  value,
  onChange,
}: {
  roles: IdentityRole[];
  value: string[];
  onChange: (value: string[]) => void;
}) => (
  <div className="flex flex-wrap gap-2">
    {roles.map((role) => {
      const active = value.includes(role.name);
      return (
        <button
          key={role.id}
          type="button"
          aria-pressed={active}
          onClick={() => onChange(active ? value.filter((r) => r !== role.name) : [...value, role.name])}
          className={cn(
            'inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-medium transition',
            active ? 'border-primary bg-primary-soft text-primary' : 'border-border text-muted hover:border-border-strong',
          )}
        >
          {active && <Check className="size-3.5" />}
          {role.name}
        </button>
      );
    })}
  </div>
);

interface UserFormValues {
  userName: string;
  email: string;
  name: string;
  surname: string;
  phoneNumber: string;
  password: string;
  isActive: boolean;
  lockoutEnabled: boolean;
  roleNames: string[];
}

function UserForm({
  user,
  roles,
  initialRoles,
  error,
  onSubmit,
}: {
  user: IdentityUser | null;
  roles: IdentityRole[];
  initialRoles: string[];
  error: string | undefined;
  onSubmit: (values: UserFormValues) => void;
}) {
  const { t } = useTranslation();
  const canManageRoles = usePermission(IdentityPermissions.Users.ManageRoles) || !user;

  const schema = useMemo(
    () =>
      z.object({
        userName: z.string().trim().min(1, t('validation.required')).max(256),
        email: z.email(t('validation.email')),
        name: z.string().trim().max(64, t('validation.maxLength', { count: 64 })),
        surname: z.string().trim().max(64, t('validation.maxLength', { count: 64 })),
        phoneNumber: z.string().trim().max(16, t('validation.maxLength', { count: 16 })),
        // Required for new users; optional (keep current) when editing.
        password: user ? z.union([z.literal(''), passwordSchema(t)]) : passwordSchema(t),
        isActive: z.boolean(),
        lockoutEnabled: z.boolean(),
        roleNames: z.array(z.string()),
      }),
    [t, user],
  );

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<UserFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      userName: user?.userName ?? '',
      email: user?.email ?? '',
      name: user?.name ?? '',
      surname: user?.surname ?? '',
      phoneNumber: user?.phoneNumber ?? '',
      password: '',
      isActive: user?.isActive ?? true,
      lockoutEnabled: user?.lockoutEnabled ?? true,
      roleNames: initialRoles,
    },
  });

  return (
    <form id={FORM_ID} noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <FormError message={error} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={t('auth.userName')} error={errors.userName?.message}>
          <Input autoComplete="off" {...register('userName')} />
        </Field>
        <Field label={t('auth.email')} error={errors.email?.message}>
          <Input type="email" autoComplete="off" {...register('email')} />
        </Field>
        <Field label={t('profile.name')} error={errors.name?.message} optional optionalLabel={t('common.optional')}>
          <Input {...register('name')} />
        </Field>
        <Field label={t('profile.surname')} error={errors.surname?.message} optional optionalLabel={t('common.optional')}>
          <Input {...register('surname')} />
        </Field>
        <Field label={t('profile.phoneNumber')} error={errors.phoneNumber?.message} optional optionalLabel={t('common.optional')}>
          <Input type="tel" {...register('phoneNumber')} />
        </Field>
        <Field
          label={t('admin.users.password')}
          error={errors.password?.message}
          hint={user ? t('admin.users.passwordEditHint') : t('auth.passwordHint')}
        >
          <PasswordInput autoComplete="new-password" {...register('password')} />
        </Field>
      </div>

      {canManageRoles && (
        <Field label={t('admin.users.roles')} hint={t('admin.users.rolesHint')}>
          <Controller
            control={control}
            name="roleNames"
            render={({ field }) => <RolePicker roles={roles} value={field.value} onChange={field.onChange} />}
          />
        </Field>
      )}

      <div className="space-y-4 rounded-2xl border border-border bg-surface-2/60 p-4">
        <Controller
          control={control}
          name="isActive"
          render={({ field }) => (
            <Switch
              checked={field.value}
              onCheckedChange={field.onChange}
              label={t('admin.users.isActive')}
              description={t('admin.users.isActiveHint')}
            />
          )}
        />
        <Controller
          control={control}
          name="lockoutEnabled"
          render={({ field }) => (
            <Switch
              checked={field.value}
              onCheckedChange={field.onChange}
              label={t('admin.users.lockoutEnabled')}
              description={t('admin.users.lockoutEnabledHint')}
            />
          )}
        />
      </div>
    </form>
  );
}

function UserDialogBody({ user, onClose }: { user: IdentityUser | null; onClose: () => void }) {
  const { t } = useTranslation();
  const roles = useAssignableRoles();
  const userRoles = useUserRoles(user?.id);
  const create = useCreateUser();
  const update = useUpdateUser(user?.id ?? '');
  const ready = roles.data && (!user || userRoles.data);

  const submit = (values: UserFormValues) => {
    const common = {
      userName: values.userName,
      email: values.email,
      name: values.name || null,
      surname: values.surname || null,
      phoneNumber: values.phoneNumber || null,
      isActive: values.isActive,
      lockoutEnabled: values.lockoutEnabled,
      roleNames: values.roleNames,
    };
    if (user) {
      update.mutate(
        { ...common, password: values.password || null, concurrencyStamp: user.concurrencyStamp },
        { onSuccess: onClose },
      );
    } else {
      create.mutate({ ...common, password: values.password }, { onSuccess: onClose });
    }
  };

  return (
    <DialogContent
      size="lg"
      title={user ? t('admin.users.editTitle') : t('admin.users.createTitle')}
      description={user?.userName}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            {t('common.cancel')}
          </Button>
          <Button type="submit" form={FORM_ID} disabled={!ready} loading={user ? update.isPending : create.isPending}>
            {user ? t('common.save') : t('common.create')}
          </Button>
        </>
      }
    >
      {ready ? (
        <UserForm
          user={user}
          roles={roles.data.items}
          // New users start with the default roles, as self-registered ones do.
          initialRoles={
            user
              ? (userRoles.data?.items.map((r) => r.name) ?? [])
              : roles.data.items.filter((r) => r.isDefault).map((r) => r.name)
          }
          error={(user ? update.error : create.error)?.message}
          onSubmit={submit}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton key={i} className="h-16" />
          ))}
        </div>
      )}
    </DialogContent>
  );
}

/** Create (user = null) or edit a user account. */
export function UserDialog({ open, user, onClose }: { open: boolean; user: IdentityUser | null; onClose: () => void }) {
  return (
    <Dialog open={open} onOpenChange={(value) => !value && onClose()}>
      {open && <UserDialogBody user={user} onClose={onClose} />}
    </Dialog>
  );
}
