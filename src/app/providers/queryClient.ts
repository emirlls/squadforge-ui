import { MutationCache, QueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { toApiError } from '@/shared/api/errors';

/**
 * - Client errors (4xx) are not retried: they will not fix themselves.
 * - Mutations announce success/failure centrally through `meta` (see react-query.d.ts).
 */
export const createQueryClient = () =>
  new QueryClient({
    mutationCache: new MutationCache({
      onSuccess: (_data, _variables, _result, mutation) => {
        const message = mutation.meta?.successMessage;
        if (message) toast.success(message);
      },
      onError: (error, _variables, _result, mutation) => {
        if (!mutation.meta?.silentError) toast.error(toApiError(error).message);
      },
    }),
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        refetchOnWindowFocus: true,
        retry: (failureCount, error) => {
          const status = toApiError(error).status;
          if (status != null && status >= 400 && status < 500) return false;
          return failureCount < 2;
        },
      },
      mutations: { retry: false },
    },
  });
