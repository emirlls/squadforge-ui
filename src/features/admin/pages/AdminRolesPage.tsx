import { KeyRound, Lock, MoreVertical, Pencil, Plus, ShieldCheck, Trash2, UsersRound } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Can } from '@/features/auth/components/Can';
import { usePermissions } from '@/features/auth/queries';
import { DEFAULT_PAGE_SIZE } from '@/shared/api/types';
import { IdentityPermissions } from '@/shared/domain/permissions';
import { useDebouncedValue } from '@/shared/hooks/useDebouncedValue';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { formatDate } from '@/shared/lib/datetime';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { useConfirm } from '@/shared/ui/ConfirmDialog';
import { Menu, MenuContent, MenuItem, MenuTrigger } from '@/shared/ui/Menu';
import { Pagination } from '@/shared/ui/Pagination';
import { EmptyState, ErrorState, PageHeader, Skeleton } from '@/shared/ui/States';
import { Tooltip } from '@/shared/ui/Tooltip';
import { AdminTable, AdminToolbar } from '../components/AdminToolbar';
import { PermissionsDialog, type PermissionTarget } from '../components/PermissionsDialog';
import { RoleDialog } from '../components/RoleDialog';
import { useDeleteRole, useRoles } from '../queries';
import type { IdentityRole } from '../types';

/** Roles and what each role may do (AbpIdentity.Roles.*). */
export default function AdminRolesPage() {
  const { t } = useTranslation();
  useDocumentTitle(t('admin.roles.title'));
  const { has } = usePermissions();
  const confirm = useConfirm();
  const [search, setSearch] = useState('');
  const filter = useDebouncedValue(search.trim());
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<{ role: IdentityRole | null } | null>(null);
  const [permissionTarget, setPermissionTarget] = useState<PermissionTarget | null>(null);
  const remove = useDeleteRole();

  const roles = useRoles({
    filter: filter || undefined,
    skipCount: (page - 1) * DEFAULT_PAGE_SIZE,
    maxResultCount: DEFAULT_PAGE_SIZE,
  });

  const handleDelete = async (role: IdentityRole) => {
    if (
      await confirm({
        title: t('admin.roles.deleteTitle', { name: role.name }),
        description: t('admin.roles.deleteText'),
        confirmLabel: t('common.delete'),
        tone: 'danger',
        requireText: role.name,
        requireTextLabel: t('admin.roles.deleteConfirmLabel', { name: role.name }),
      })
    ) {
      remove.mutate(role.id);
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow={
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="size-3.5" /> {t('nav.administration')}
          </span>
        }
        title={t('admin.roles.title')}
        description={t('admin.roles.subtitle')}
        actions={
          <Can permission={IdentityPermissions.Roles.Create}>
            <Button onClick={() => setEditing({ role: null })}>
              <Plus /> {t('admin.roles.create')}
            </Button>
          </Can>
        }
      />

      <AdminToolbar
        search={search}
        onSearch={(value) => {
          setSearch(value);
          setPage(1);
        }}
        placeholder={t('admin.roles.filter')}
        summary={roles.data && t('admin.roles.total', { count: roles.data.totalCount })}
      />

      {roles.isPending ? (
        <Skeleton className="h-64" />
      ) : roles.isError ? (
        <ErrorState error={roles.error} onRetry={() => roles.refetch()} />
      ) : roles.data.items.length === 0 ? (
        <EmptyState icon={<UsersRound />} title={t('admin.roles.empty')} />
      ) : (
        <>
          <AdminTable
            dimmed={roles.isPlaceholderData}
            minWidthClass="min-w-[30rem]"
            head={
              <>
                <th className="px-4 py-3 text-left font-semibold">{t('admin.roles.name')}</th>
                <th className="px-4 py-3 text-left font-semibold">{t('admin.users.createdAt')}</th>
                <th className="px-4 py-3 text-right font-semibold">
                  <span className="sr-only">{t('admin.actions')}</span>
                </th>
              </>
            }
          >
            {roles.data.items.map((role) => (
              <tr key={role.id} className="border-b border-border last:border-0 hover:bg-surface-2/60">
                <td className="px-4 py-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold">{role.name}</span>
                    {role.isStatic && (
                      <Tooltip content={t('admin.roles.staticHint')}>
                        <span>
                          <Badge tone="neutral">
                            <Lock /> {t('admin.roles.static')}
                          </Badge>
                        </span>
                      </Tooltip>
                    )}
                    {role.isDefault && <Badge tone="success">{t('admin.roles.default')}</Badge>}
                    {role.isPublic && <Badge tone="outline">{t('admin.roles.public')}</Badge>}
                  </div>
                </td>
                <td className="px-4 py-3 text-muted">{formatDate(role.creationTime)}</td>
                <td className="px-4 py-3 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <Can permission={IdentityPermissions.Roles.ManagePermissions}>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() =>
                          setPermissionTarget({ providerName: 'R', providerKey: role.name, displayName: role.name })
                        }
                      >
                        <KeyRound /> {t('admin.users.permissions')}
                      </Button>
                    </Can>
                    <Menu>
                      <MenuTrigger
                        className="grid size-8 place-items-center rounded-lg text-subtle hover:bg-surface-2 hover:text-foreground"
                        aria-label={`${t('admin.actions')}: ${role.name}`}
                      >
                        <MoreVertical className="size-4" />
                      </MenuTrigger>
                      <MenuContent>
                        <MenuItem
                          icon={<Pencil />}
                          disabled={!has(IdentityPermissions.Roles.Update)}
                          onSelect={() => setEditing({ role })}
                        >
                          {t('common.edit')}
                        </MenuItem>
                        <MenuItem
                          icon={<Trash2 />}
                          tone="danger"
                          disabled={role.isStatic || !has(IdentityPermissions.Roles.Delete)}
                          onSelect={() => handleDelete(role)}
                        >
                          {t('common.delete')}
                        </MenuItem>
                      </MenuContent>
                    </Menu>
                  </div>
                </td>
              </tr>
            ))}
          </AdminTable>
          <Pagination page={page} pageSize={DEFAULT_PAGE_SIZE} totalCount={roles.data.totalCount} onPageChange={setPage} />
        </>
      )}

      <RoleDialog open={!!editing} role={editing?.role ?? null} onClose={() => setEditing(null)} />
      <PermissionsDialog target={permissionTarget} onClose={() => setPermissionTarget(null)} />
    </div>
  );
}
