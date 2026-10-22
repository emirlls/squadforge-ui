import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { canReloadForNewBuild, isStaleChunkError, reloadForNewBuild } from './staleBuild';
import { storageKeys } from './storage';

describe('isStaleChunkError', () => {
  it('recognizes failed chunk imports in every major browser', () => {
    const messages = [
      'Failed to fetch dynamically imported module: https://squadforge.com.tr/assets/TeamStatsPage-DE_qfMEw.js',
      'error loading dynamically imported module: https://squadforge.com.tr/assets/x.js',
      'Importing a module script failed.',
      'Unable to preload CSS for /assets/x.css',
    ];
    for (const message of messages) expect(isStaleChunkError(new Error(message))).toBe(true);
  });

  it('leaves other errors alone', () => {
    expect(isStaleChunkError(new Error('Cannot read properties of undefined'))).toBe(false);
    expect(isStaleChunkError('Failed to fetch dynamically imported module')).toBe(false);
  });
});

describe('reloadForNewBuild', () => {
  const reload = vi.fn();

  beforeEach(() => {
    localStorage.clear();
    vi.stubGlobal('location', { ...window.location, reload });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    reload.mockReset();
  });

  it('reloads once, then not again within a minute', () => {
    expect(canReloadForNewBuild()).toBe(true);
    expect(reloadForNewBuild()).toBe(true);
    expect(canReloadForNewBuild()).toBe(false);
    expect(reloadForNewBuild()).toBe(false);
    expect(reload).toHaveBeenCalledTimes(1);
  });

  it('reloads again after a minute', () => {
    localStorage.setItem(storageKeys.staleBuildReload, String(Date.now() - 61_000));
    expect(reloadForNewBuild()).toBe(true);
    expect(reload).toHaveBeenCalledTimes(1);
  });
});
