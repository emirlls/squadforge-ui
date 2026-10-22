/** localStorage access that never throws (private mode, blocked storage). */
export const safeStorage = {
  get(key: string): string | null {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  set(key: string, value: string) {
    try {
      window.localStorage.setItem(key, value);
    } catch {
      // Storage unavailable: the value only lives for this page load.
    }
  },
  remove(key: string) {
    try {
      window.localStorage.removeItem(key);
    } catch {
      // ignore
    }
  },
};

export const storageKeys = {
  session: 'squadforge.session',
  language: 'squadforge.lang',
  theme: 'squadforge.theme',
  staleBuildReload: 'squadforge.staleBuildReload',
} as const;
