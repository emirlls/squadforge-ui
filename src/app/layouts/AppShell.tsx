import * as DialogPrimitive from '@radix-ui/react-dialog';
import {
  ChevronsUpDown,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Menu as MenuIcon,
  Settings,
  Shield,
  UserCog,
  UserRound,
  Users,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { NavLink, Outlet, useNavigate } from 'react-router';
import { useCurrentUser, useCurrentUserName, useLogout, usePermissions } from '@/features/auth/queries';
import { RealtimeIndicator } from '@/features/realtime/RealtimeIndicator';
import { TeamCrest } from '@/features/teams/components/TeamCrest';
import { useMyTeams } from '@/features/teams/queries';
import { paths } from '@/shared/config/paths';
import { TeamRole } from '@/shared/domain/enums';
import {
  BoardPermissions,
  FeatureSettingPermissions,
  IdentityPermissions,
  TeamPermissions,
} from '@/shared/domain/permissions';
import { cn } from '@/shared/lib/cn';
import { Avatar } from '@/shared/ui/Avatar';
import { Menu, MenuContent, MenuItem, MenuLabel, MenuSeparator, MenuTrigger } from '@/shared/ui/Menu';
import { Skeleton } from '@/shared/ui/States';
import { Brand } from './Brand';
import { LanguageSwitch, ThemeToggle } from './Preferences';

const navItemClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    'group flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition [&_svg]:size-4.5',
    isActive ? 'bg-primary-soft text-primary' : 'text-muted hover:bg-surface-2 hover:text-foreground',
  );

function UserMenu({ onNavigate }: { onNavigate?: () => void }) {
  const { t } = useTranslation();
  const user = useCurrentUser();
  const name = useCurrentUserName();
  const logout = useLogout();
  const navigate = useNavigate();

  return (
    <Menu>
      <MenuTrigger className="flex w-full items-center gap-3 rounded-xl p-2 text-left transition outline-none hover:bg-surface-2 focus-visible:ring-4 focus-visible:ring-primary-soft">
        <Avatar name={name || '?'} size="sm" />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-semibold">{name}</span>
          <span className="block truncate text-xs text-muted">{user?.email}</span>
        </span>
        <ChevronsUpDown className="size-4 text-subtle" />
      </MenuTrigger>
      <MenuContent align="start" className="w-60">
        <MenuLabel>{user?.userName}</MenuLabel>
        <MenuItem
          icon={<UserRound />}
          onSelect={() => {
            onNavigate?.();
            navigate(paths.profile);
          }}
        >
          {t('nav.profile')}
        </MenuItem>
        <MenuSeparator />
        <MenuItem
          icon={<LogOut />}
          tone="danger"
          onSelect={async () => {
            onNavigate?.();
            await logout();
            navigate(paths.login, { replace: true });
          }}
        >
          {t('nav.logout')}
        </MenuItem>
      </MenuContent>
    </Menu>
  );
}

function TeamLinks({ onNavigate }: { onNavigate?: () => void }) {
  const { t } = useTranslation();
  const { data: teams, isPending } = useMyTeams();

  if (isPending) {
    return (
      <div className="space-y-2 px-3">
        <Skeleton className="h-8" />
        <Skeleton className="h-8" />
      </div>
    );
  }
  if (!teams?.length) return null;

  return (
    <div className="space-y-0.5">
      {teams.map((team) => (
        <NavLink key={team.id} to={paths.team(team.id)} className={navItemClass} onClick={onNavigate}>
          <TeamCrest team={team} size="xs" />
          <span className="min-w-0 flex-1 truncate">{team.name}</span>
          {team.myRole === TeamRole.HeadCoach && (
            <span className="rounded-md bg-surface-3 px-1.5 py-0.5 text-[10px] font-bold text-muted">
              {t('teams.coachBadge')}
            </span>
          )}
        </NavLink>
      ))}
    </div>
  );
}

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const { t } = useTranslation();
  const { has } = usePermissions();
  const canViewTeams = has(TeamPermissions.Default);
  const adminLinks = [
    { to: paths.adminUsers, label: t('nav.adminUsers'), icon: <UserCog />, visible: has(IdentityPermissions.Users.Default) },
    { to: paths.adminRoles, label: t('nav.adminRoles'), icon: <KeyRound />, visible: has(IdentityPermissions.Roles.Default) },
    { to: paths.adminTeams, label: t('nav.adminTeams'), icon: <Shield />, visible: has(TeamPermissions.ViewAll) },
    { to: paths.adminSettings, label: t('nav.adminSettings'), icon: <Settings />, visible: has(FeatureSettingPermissions.Default) },
  ].filter((link) => link.visible);

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center px-5">
        <Brand onClick={onNavigate} />
      </div>
      <nav className="scrollbar-thin flex-1 space-y-6 overflow-y-auto px-3 py-2">
        <div className="space-y-0.5">
          <NavLink to={paths.home} end className={navItemClass} onClick={onNavigate}>
            <LayoutDashboard /> {t('nav.dashboard')}
          </NavLink>
          {canViewTeams && (
            <NavLink to={paths.teams} end className={navItemClass} onClick={onNavigate}>
              <Users /> {t('nav.teams')}
            </NavLink>
          )}
          {has(BoardPermissions.Default) && (
            <NavLink to={paths.board} className={navItemClass} onClick={onNavigate}>
              <Megaphone /> {t('nav.board')}
            </NavLink>
          )}
        </div>

        {canViewTeams && <TeamLinks onNavigate={onNavigate} />}

        {adminLinks.length > 0 && (
          <div className="space-y-0.5">
            <div className="px-3 pb-1.5 text-[11px] font-semibold tracking-[0.14em] text-subtle uppercase">
              {t('nav.administration')}
            </div>
            {adminLinks.map((link) => (
              <NavLink key={link.to} to={link.to} className={navItemClass} onClick={onNavigate}>
                {link.icon} {link.label}
              </NavLink>
            ))}
          </div>
        )}
      </nav>
      <div className="space-y-2 border-t border-border p-3">
        <div className="flex items-center justify-between px-1">
          <RealtimeIndicator />
          <div className="flex items-center">
            <LanguageSwitch />
            <ThemeToggle />
          </div>
        </div>
        <UserMenu onNavigate={onNavigate} />
      </div>
    </div>
  );
}

export function AppShell() {
  const { t } = useTranslation();
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <div className="min-h-dvh lg:pl-68">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-68 border-r border-border bg-surface lg:block">
        <SidebarContent />
      </aside>

      <header className="glass sticky top-0 z-20 flex h-14 items-center justify-between border-b border-border px-4 lg:hidden">
        <Brand />
        <div className="flex items-center gap-1">
          <RealtimeIndicator className="hidden sm:inline-flex" />
          <DialogPrimitive.Root open={drawerOpen} onOpenChange={setDrawerOpen}>
            <DialogPrimitive.Trigger
              className="grid size-10 place-items-center rounded-xl text-muted hover:bg-surface-2 hover:text-foreground"
              aria-label={t('nav.openMenu')}
            >
              <MenuIcon className="size-5" />
            </DialogPrimitive.Trigger>
            <DialogPrimitive.Portal>
              <DialogPrimitive.Overlay className="fixed inset-0 z-40 bg-black/50 data-[state=open]:animate-fade-in" />
              <DialogPrimitive.Content className="fixed inset-y-0 left-0 z-50 w-[min(20rem,88vw)] border-r border-border bg-surface shadow-pop outline-none data-[state=open]:animate-slide-up">
                <DialogPrimitive.Title className="sr-only">{t('nav.openMenu')}</DialogPrimitive.Title>
                <DialogPrimitive.Description className="sr-only">{t('common.appName')}</DialogPrimitive.Description>
                <DialogPrimitive.Close
                  className="absolute top-4 right-3 grid size-8 place-items-center rounded-lg text-muted hover:bg-surface-2"
                  aria-label={t('common.close')}
                >
                  <X className="size-4" />
                </DialogPrimitive.Close>
                <SidebarContent onNavigate={() => setDrawerOpen(false)} />
              </DialogPrimitive.Content>
            </DialogPrimitive.Portal>
          </DialogPrimitive.Root>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-10 lg:py-10">
        <Outlet />
      </main>
    </div>
  );
}
