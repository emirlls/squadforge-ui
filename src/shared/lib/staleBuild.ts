import { safeStorage, storageKeys } from './storage';

/** Reload at most this often, so a real outage does not turn into a reload loop. */
const MIN_RELOAD_INTERVAL_MS = 60_000;

/** How Chromium, Firefox and Safari word a failed `import()` of a chunk, plus Vite's own CSS preload error. */
const STALE_CHUNK_ERROR =
  /Failed to fetch dynamically imported module|error loading dynamically imported module|Importing a module script failed|Unable to preload CSS/i;

/**
 * Each deploy renames the lazily loaded page chunks. A tab that was opened before it still runs the old build
 * and asks for chunks the server may no longer have.
 */
export const isStaleChunkError = (error: unknown) => error instanceof Error && STALE_CHUNK_ERROR.test(error.message);

/** False when a reload for a new build already happened within the last minute. Only reads. */
export const canReloadForNewBuild = () =>
  Date.now() - Number(safeStorage.get(storageKeys.staleBuildReload) ?? 0) >= MIN_RELOAD_INTERVAL_MS;

/** Loads the current build. Returns false (and does nothing) when it already tried within the last minute. */
export const reloadForNewBuild = () => {
  if (!canReloadForNewBuild()) return false;

  safeStorage.set(storageKeys.staleBuildReload, String(Date.now()));
  window.location.reload();
  return true;
};
