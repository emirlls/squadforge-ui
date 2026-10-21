import { QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { useState, type ReactNode } from 'react';
import { Toaster } from 'sonner';
import { useTheme } from '@/shared/hooks/useTheme';
import { ConfirmProvider } from '@/shared/ui/ConfirmDialog';
import { TooltipProvider } from '@/shared/ui/Tooltip';
import { createQueryClient } from './queryClient';

const ThemedToaster = () => {
  const { theme } = useTheme();
  return <Toaster theme={theme} position="top-right" richColors closeButton toastOptions={{ duration: 4500 }} />;
};

export function AppProviders({ children }: { children: ReactNode }) {
  const [queryClient] = useState(createQueryClient);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <ConfirmProvider>{children}</ConfirmProvider>
        <ThemedToaster />
      </TooltipProvider>
      {import.meta.env.DEV && <ReactQueryDevtools buttonPosition="bottom-left" />}
    </QueryClientProvider>
  );
}
