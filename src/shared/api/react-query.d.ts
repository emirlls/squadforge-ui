import '@tanstack/react-query';
import type { ApiError } from './errors';

interface SquadForgeMutationMeta extends Record<string, unknown> {
  /** Toast shown when the mutation succeeds. */
  successMessage?: string;
  /** The caller shows the error itself (e.g. inline in a form); skip the global toast. */
  silentError?: boolean;
}

declare module '@tanstack/react-query' {
  interface Register {
    defaultError: ApiError;
    mutationMeta: SquadForgeMutationMeta;
  }
}
