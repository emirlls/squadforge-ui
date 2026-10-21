import { Outlet } from 'react-router';
import { Brand } from './Brand';
import { LanguageSwitch, ThemeToggle } from './Preferences';

/** Landing pages of shared links (team / match invitations). */
export function PublicLayout() {
  return (
    <div className="relative min-h-dvh overflow-hidden">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-96 hero-glow" />
      <header className="relative flex items-center justify-between p-4 sm:p-6">
        <Brand />
        <div className="flex items-center gap-1">
          <LanguageSwitch />
          <ThemeToggle />
        </div>
      </header>
      <main className="relative mx-auto flex w-full max-w-xl flex-col px-4 pt-4 pb-16 sm:pt-10">
        <Outlet />
      </main>
    </div>
  );
}
