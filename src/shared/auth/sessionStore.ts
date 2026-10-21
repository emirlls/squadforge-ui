import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { storageKeys } from '@/shared/lib/storage';

export interface Session {
  accessToken: string;
  refreshToken: string | null;
  /** Epoch milliseconds. */
  expiresAt: number;
}

export type SessionEndReason = 'expired' | 'logout';

interface SessionState {
  session: Session | null;
  /** Why the last session ended; the login page shows it once. */
  endReason: SessionEndReason | null;
  start: (session: Session) => void;
  update: (session: Session) => void;
  end: (reason: SessionEndReason) => void;
  clearEndReason: () => void;
}

export const useSessionStore = create<SessionState>()(
  persist(
    (set) => ({
      session: null,
      endReason: null,
      start: (session) => set({ session, endReason: null }),
      update: (session) => set({ session }),
      end: (reason) => set({ session: null, endReason: reason }),
      clearEndReason: () => set({ endReason: null }),
    }),
    {
      name: storageKeys.session,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ session: state.session }),
      version: 1,
    },
  ),
);

/** Keep tabs in sync: a login, logout or token refresh in one tab is picked up by the others. */
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key === storageKeys.session) {
      void useSessionStore.persist.rehydrate();
    }
  });
}

export const selectIsAuthenticated = (state: SessionState) => state.session !== null;
