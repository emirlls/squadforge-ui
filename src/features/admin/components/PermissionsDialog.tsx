import { Lock, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/shared/lib/cn';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Checkbox } from '@/shared/ui/Checkbox';
import { Dialog, DialogContent } from '@/shared/ui/Dialog';
import { Input } from '@/shared/ui/Form';
import { ErrorState, Skeleton } from '@/shared/ui/States';
import {
  changesOf,
  depthOf,
  grantedByOthers,
  initialSelection,
  isLocked,
  setAll,
  toggle,
} from '../model/permissionTree';
import { usePermissionList, useUpdatePermissions } from '../queries';
import type { PermissionList, PermissionProviderName } from '../types';

export interface PermissionTarget {
  providerName: PermissionProviderName;
  /** Role name for R, user id for U. */
  providerKey: string;
  /** Shown in the title. */
  displayName: string;
}

const countGranted = (names: string[], selection: Set<string>) => names.filter((n) => selection.has(n)).length;

function PermissionEditor({ target, list, onClose }: { target: PermissionTarget; list: PermissionList; onClose: () => void }) {
  const { t } = useTranslation();
  const update = useUpdatePermissions(target.providerName, target.providerKey);
  const [selection, setSelection] = useState(() => initialSelection(list));
  const [groupName, setGroupName] = useState(list.groups[0]?.name ?? '');
  const [search, setSearch] = useState('');

  const allPermissions = useMemo(() => list.groups.flatMap((g) => g.permissions), [list]);
  const changes = changesOf(list, selection, target.providerName);
  const group = list.groups.find((g) => g.name === groupName) ?? list.groups[0];
  const query = search.trim().toLocaleLowerCase();

  const visible = query
    ? allPermissions.filter((p) => p.displayName.toLocaleLowerCase().includes(query) || p.name.toLowerCase().includes(query))
    : (group?.permissions ?? []);
  const editable = (group?.permissions ?? []).filter((p) => !isLocked(p, target.providerName));
  const allEditable = allPermissions.filter((p) => !isLocked(p, target.providerName));
  const groupGranted = countGranted(editable.map((p) => p.name), selection);
  const allGranted = countGranted(allEditable.map((p) => p.name), selection);

  return (
    <DialogContent
      size="xl"
      title={t('admin.permissions.title', { name: target.displayName })}
      description={t('admin.permissions.subtitle')}
      dismissible={!update.isPending}
      footer={
        <>
          <span className="mr-auto self-center text-xs text-muted">
            {changes.length ? t('admin.permissions.changes', { count: changes.length }) : t('admin.permissions.noChanges')}
          </span>
          <Button variant="secondary" onClick={onClose}>
            {t('common.cancel')}
          </Button>
          <Button
            disabled={changes.length === 0}
            loading={update.isPending}
            onClick={() => update.mutate(changes, { onSuccess: onClose })}
          >
            {t('common.save')}
          </Button>
        </>
      }
    >
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Checkbox
          checked={allEditable.length > 0 && allGranted === allEditable.length}
          indeterminate={allGranted > 0}
          onCheckedChange={(granted) => setSelection((s) => setAll(s, allEditable, target.providerName, granted))}
          label={<span className="font-semibold">{t('admin.permissions.grantAll')}</span>}
        />
        <div className="relative sm:w-64">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-subtle" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('admin.permissions.search')}
            className="h-9 pl-9"
          />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-[14rem_1fr]">
        <nav className={cn('flex gap-1 overflow-x-auto md:flex-col', query && 'pointer-events-none opacity-40')}>
          {list.groups.map((g) => {
            const names = g.permissions.map((p) => p.name);
            const active = g.name === group?.name;
            return (
              <button
                key={g.name}
                type="button"
                onClick={() => setGroupName(g.name)}
                className={cn(
                  'flex shrink-0 items-center justify-between gap-3 rounded-xl px-3 py-2 text-left text-sm transition',
                  active ? 'bg-primary-soft font-semibold text-primary' : 'text-muted hover:bg-surface-2 hover:text-foreground',
                )}
              >
                <span className="truncate">{g.displayName}</span>
                <span className="text-xs tabular opacity-80">
                  {countGranted(names, selection)}/{names.length}
                </span>
              </button>
            );
          })}
        </nav>

        <div className="min-h-64 rounded-2xl border border-border bg-surface-2/40 p-4">
          {!query && group && (
            <div className="mb-3 border-b border-border pb-3">
              <Checkbox
                checked={editable.length > 0 && groupGranted === editable.length}
                indeterminate={groupGranted > 0}
                disabled={editable.length === 0}
                onCheckedChange={(granted) => setSelection((s) => setAll(s, editable, target.providerName, granted))}
                label={
                  <span className="font-semibold">
                    {group.displayName} · {t('admin.permissions.grantGroup')}
                  </span>
                }
              />
            </div>
          )}
          <ul className="space-y-2">
            {visible.map((permission) => {
              const locked = isLocked(permission, target.providerName);
              const sources = grantedByOthers(permission, target.providerName);
              return (
                <li key={permission.name} style={{ paddingLeft: query ? 0 : depthOf(permission, allPermissions) * 22 }}>
                  <Checkbox
                    checked={selection.has(permission.name)}
                    disabled={locked}
                    onCheckedChange={(granted) =>
                      setSelection((s) => toggle(s, permission, allPermissions, target.providerName, granted))
                    }
                    label={
                      <span className="inline-flex flex-wrap items-center gap-2">
                        {permission.displayName}
                        {locked && (
                          <Badge tone="info">
                            <Lock />
                            {t('admin.permissions.inherited', { roles: sources.map((s) => s.providerKey).join(', ') })}
                          </Badge>
                        )}
                      </span>
                    }
                    description={<span className="font-mono text-[11px]">{permission.name}</span>}
                  />
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </DialogContent>
  );
}

/** Grants and revokes permissions of a role or a user through ABP's permission management API. */
export function PermissionsDialog({ target, onClose }: { target: PermissionTarget | null; onClose: () => void }) {
  return (
    <Dialog open={!!target} onOpenChange={(open) => !open && onClose()}>
      {target && <PermissionsDialogBody target={target} onClose={onClose} />}
    </Dialog>
  );
}

function PermissionsDialogBody({ target, onClose }: { target: PermissionTarget; onClose: () => void }) {
  const { t } = useTranslation();
  const permissions = usePermissionList(target.providerName, target.providerKey);

  if (permissions.data) return <PermissionEditor target={target} list={permissions.data} onClose={onClose} />;

  return (
    <DialogContent size="xl" title={t('admin.permissions.title', { name: target.displayName })}>
      {permissions.isError ? (
        <ErrorState error={permissions.error} onRetry={() => permissions.refetch()} />
      ) : (
        <div className="grid gap-4 md:grid-cols-[14rem_1fr]">
          <Skeleton className="h-64" />
          <Skeleton className="h-64" />
        </div>
      )}
    </DialogContent>
  );
}

