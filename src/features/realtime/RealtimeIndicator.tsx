import { useTranslation } from 'react-i18next';
import { cn } from '@/shared/lib/cn';
import { LiveDot } from '@/shared/ui/Badge';
import { Tooltip } from '@/shared/ui/Tooltip';
import { useRealtime } from './RealtimeProvider';

export const RealtimeIndicator = ({ className }: { className?: string }) => {
  const { t } = useTranslation();
  const { status } = useRealtime();
  if (status === 'idle') return null;

  const label = {
    connected: t('realtime.connected'),
    connecting: t('realtime.connecting'),
    reconnecting: t('realtime.reconnecting'),
    disconnected: t('realtime.disconnected'),
  }[status];

  return (
    <Tooltip content="SignalR · WebSocket">
      <span
        className={cn(
          'inline-flex items-center gap-2 rounded-full px-2.5 py-1 text-xs font-medium',
          status === 'connected' && 'bg-primary-soft text-primary',
          (status === 'connecting' || status === 'reconnecting') && 'bg-warning-soft text-warning',
          status === 'disconnected' && 'bg-surface-3 text-muted',
          className,
        )}
        role="status"
      >
        {status === 'connected' ? <LiveDot /> : <span className="size-2 rounded-full bg-current" />}
        {label}
      </span>
    </Tooltip>
  );
};
