import { useCallback, useSyncExternalStore } from 'react';
import { safeStorage, storageKeys } from '@/shared/lib/storage';

export type Theme = 'light' | 'dark';

const listeners = new Set<() => void>();

const read = (): Theme => (document.documentElement.classList.contains('dark') ? 'dark' : 'light');

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

/** The initial theme is applied by public/theme-init.js (loaded in index.html's head) before first paint. */
export const useTheme = () => {
  const theme = useSyncExternalStore(subscribe, read, () => 'dark' as Theme);

  const setTheme = useCallback((next: Theme) => {
    document.documentElement.classList.toggle('dark', next === 'dark');
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', next === 'dark' ? '#080b10' : '#f4f6f8');
    safeStorage.set(storageKeys.theme, next);
    listeners.forEach((listener) => listener());
  }, []);

  return { theme, setTheme, toggle: () => setTheme(theme === 'dark' ? 'light' : 'dark') };
};
