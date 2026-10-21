import { KeyRound, MoreVertical, Pencil, ShieldCheck, Trash2, UserPlus, Users } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Can } from '@/features/auth/components/Can';
import { useCurrentUser, usePermissions } from '@/features/auth/queries';
import { DEFAULT_PAGE_SIZE } from '@/shared/api/types';
import { IdentityPermissions } from '@/shared/domain/permissions';
import { useDebouncedValue } from '@/shared/hooks/useDebouncedValue';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { useNow } from '@/shared/hooks/useNow';
import { formatDate, parseApiDate } from '@/shared/lib/datetime';
import { Avatar } from '@/shared/ui/Avatar';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { useConfirm } from '@/shared/ui/ConfirmDialog';
import { Menu, MenuContent, MenuItem, MenuTrigger } from '@/shared/ui/Menu';
import { Pagination } from '@/shared/ui/Pagination';
import { EmptyState, ErrorState, PageHeader, Skeleton } from '@/shared/ui/States';
import { AdminTable, AdminToolbar } from '../components/AdminToolbar';
import { PermissionsDialog, type PermissionTarget } from '../components/PermissionsDialog';
import { UserDialog } from '../components/UserDialog';
import { useDeleteUser, useUsers } from '../queries';
import type { IdentityUser } from '../types';

/** Platform administration of user accounts (AbpIdentity.Users.*). */
export default function AdminUsersPage() {
  const { t } = useTranslation();
  useDocumentTitle(t('admin.users.title'));
  const me = useCurrentUser();
  const { has } = usePermissions();
  const confirm = useConfirm();
  const now = useNow(60_000);
  const [search, setSearch] = useState('');
  const filter = useDebouncedValue(search.trim());
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<{ user: IdentityUser | null } | null>(null);
  const [permissionTarget, setPermissionTarget] = useState<PermissionTarget | null>(null);
  const remove = useDeleteUser();

  const users = useUsers({
    filter: filter || undefined,
    sorting: 'creationTime desc',
    skipCount: (page - 1) * DEFAULT_PAGE_SIZE,
    maxResultCount: DEFAULT_PAGE_SIZE,
  });

  const fullName = (user: IdentityUser) => [user.name, user.surname].filter(Boolean).join(' ');
  const isLocked = (user: IdentityUser) => {
    const end = parseApiDate(user.lockoutEnd);
    return !!end && end.getTime() > now;
  };

  const handleDelete = async (user: IdentityUser) => {
    if (
      await confirm({
        title: t('admin.users.deleteTitle', { name: user.userName }),
        description: t('admin.users.deleteText'),
        confirmLabel: t('common.delete'),
        tone: 'danger',
      })
    ) {
      remove.mutate(user.id);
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
        title={t('admin.users.title')}
        description={t('admin.users.subtitle')}
        actions={
          <Can permission={IdentityPermissions.Users.Create}>
            <Button onClick={() => setEditing({ user: null })}>
              <UserPlus /> {t('admin.users.create')}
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
        placeholder={t('admin.users.filter')}
        summary={users.data && t('admin.users.total', { count: users.data.totalCount })}
      />

      {users.isPending ? (
        <Skeleton className="h-96" />
      ) : users.isError ? (
        <ErrorState error={users.error} onRetry={() => users.refetch()} />
      ) : users.data.items.length === 0 ? (
        <EmptyState icon={<Users />} title={t('admin.users.empty')} />
      ) : (
        <>
          <AdminTable
            dimmed={users.isPlaceholderData}
            head={
              <>
                <th className="px-4 py-3 text-left font-semibold">{t('admin.users.user')}</th>
                <th className="px-4 py-3 text-left font-semibold">{t('auth.email')}</th>
                <th className="px-4 py-3 text-left font-semibold">{t('admin.users.status')}</th>
                <th className="px-4 py-3 text-left font-semibold">{t('admin.users.createdAt')}</th>
                <th className="px-4 py-3 text-right font-semibold">
                  <span className="sr-only">{t('admin.actions')}</span>
                </th>
              </>
            }
          >
            {users.data.items.map((user) => {
              const isMe = user.id === me?.id;
              return (
                <tr key={user.id} className="border-b border-border last:border-0 hover:bg-surface-2/60">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <Avatar name={fullName(user) || user.userName} size="sm" />
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 font-medium">
                          {user.userName}
                          {isMe && <Badge tone="info">{t('common.you')}</Badge>}
                        </div>
                        {fullName(user) && <div className="text-xs text-muted">{fullName(user)}</div>}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-muted">{user.email}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1.5">
                      <Badge tone={user.isActive ? 'success' : 'neutral'}>
                        {user.isActive ? t('admin.users.active') : t('admin.users.inactive')}
                      </Badge>
                      {isLocked(user) && <Badge tone="danger">{t('admin.users.locked')}</Badge>}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-muted">{formatDate(user.creationTime)}</td>
                  <td className="px-4 py-3 text-right">
                    <Menu>
                      <MenuTrigger
                        className="grid size-8 place-items-center rounded-lg text-subtle hover:bg-surface-2 hover:text-foreground"
                        aria-label={`${t('admin.actions')}: ${user.userName}`}
                      >
                        <MoreVertical className="size-4" />
                      </MenuTrigger>
                      <MenuContent>
                        <MenuItem
                          icon={<Pencil />}
                          disabled={!has(IdentityPermissions.Users.Update)}
                          onSelect={() => setEditing({ user })}
                        >
                          {t('common.edit')}
                        </MenuItem>
                        <MenuItem
                          icon={<KeyRound />}
                          disabled={!has(IdentityPermissions.Users.ManagePermissions)}
                          onSelect={() =>
                            setPermissionTarget({ providerName: 'U', providerKey: user.id, displayName: user.userName })
                          }
                        >
                          {t('admin.users.permissions')}
                        </MenuItem>
                        <MenuItem
                          icon={<Trash2 />}
                          tone="danger"
                          disabled={isMe || !has(IdentityPermissions.Users.Delete)}
                          onSelect={() => handleDelete(user)}
                        >
                          {t('common.delete')}
                        </MenuItem>
                      </MenuContent>
                    </Menu>
                  </td>
                </tr>
              );
            })}
          </AdminTable>
          <Pagination page={page} pageSize={DEFAULT_PAGE_SIZE} totalCount={users.data.totalCount} onPageChange={setPage} />
        </>
      )}

      <UserDialog open={!!editing} user={editing?.user ?? null} onClose={() => setEditing(null)} />
      <PermissionsDialog target={permissionTarget} onClose={() => setPermissionTarget(null)} />
    </div>
  );
}
