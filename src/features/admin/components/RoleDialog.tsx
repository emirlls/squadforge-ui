import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/shared/ui/Button';
import { Dialog, DialogContent } from '@/shared/ui/Dialog';
import { Field, FormError, Input } from '@/shared/ui/Form';
import { Switch } from '@/shared/ui/Switch';
import { useCreateRole, useUpdateRole } from '../queries';
import type { IdentityRole } from '../types';

function RoleDialogBody({ role, onClose }: { role: IdentityRole | null; onClose: () => void }) {
  const { t } = useTranslation();
  const [name, setName] = useState(role?.name ?? '');
  const [isDefault, setIsDefault] = useState(role?.isDefault ?? false);
  const [isPublic, setIsPublic] = useState(role?.isPublic ?? true);
  const create = useCreateRole();
  const update = useUpdateRole(role?.id ?? '');
  const mutation = role ? update : create;
  const nameError = !name.trim() ? t('validation.required') : name.length > 256 ? t('validation.maxLength', { count: 256 }) : undefined;

  const submit = () => {
    const input = { name: name.trim(), isDefault, isPublic };
    if (role) update.mutate({ ...input, concurrencyStamp: role.concurrencyStamp }, { onSuccess: onClose });
    else create.mutate(input, { onSuccess: onClose });
  };

  return (
    <DialogContent
      size="md"
      title={role ? t('admin.roles.editTitle') : t('admin.roles.createTitle')}
      description={role?.isStatic ? t('admin.roles.staticHint') : undefined}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            {t('common.cancel')}
          </Button>
          <Button disabled={!!nameError} loading={mutation.isPending} onClick={submit}>
            {role ? t('common.save') : t('common.create')}
          </Button>
        </>
      }
    >
      <div className="space-y-5">
        <FormError message={mutation.error?.message} />
        <Field label={t('admin.roles.name')} error={name ? nameError : undefined}>
          <Input
            autoFocus
            value={name}
            disabled={role?.isStatic}
            maxLength={256}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && !nameError && submit()}
          />
        </Field>
        <div className="space-y-4 rounded-2xl border border-border bg-surface-2/60 p-4">
          <Switch
            checked={isDefault}
            onCheckedChange={setIsDefault}
            label={t('admin.roles.isDefault')}
            description={t('admin.roles.isDefaultHint')}
          />
          <Switch
            checked={isPublic}
            onCheckedChange={setIsPublic}
            label={t('admin.roles.isPublic')}
            description={t('admin.roles.isPublicHint')}
          />
        </div>
      </div>
    </DialogContent>
  );
}

/** Create (role = null) or edit a role. */
export function RoleDialog({ open, role, onClose }: { open: boolean; role: IdentityRole | null; onClose: () => void }) {
  return (
    <Dialog open={open} onOpenChange={(value) => !value && onClose()}>
      {open && <RoleDialogBody role={role} onClose={onClose} />}
    </Dialog>
  );
}
