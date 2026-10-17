import { useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { getErrorMessage } from '@/shared/api/errors';
import { lineupApi } from '../api';
import { draftsEqual, fromLineup, singleSlotChange, toUpdateInput, type LineupDraft } from '../model/lineupDraft';
import { lineupKeys } from '../queries';
import type { Lineup } from '../types';

export type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';

/**
 * Live editing: every change is applied optimistically and saved right away. Saves run one after another so the
 * server sees them in order; single-slot changes use PUT .../slots/{index}, everything else the full update.
 * Once nothing is in flight, the server's lineup (ratings, strength, completeness) becomes the draft again.
 */
export function useLineupEditor(teamId: string, lineup: Lineup) {
  const queryClient = useQueryClient();
  const detailKey = lineupKeys.detail(teamId, lineup.id);
  const [draft, setDraft] = useState(() => fromLineup(lineup));
  const [status, setStatus] = useState<SaveStatus>('idle');
  const draftRef = useRef(draft);
  const pending = useRef(0);
  const queue = useRef<Promise<void>>(Promise.resolve());

  const adopt = useCallback((source: Lineup) => {
    const next = fromLineup(source);
    draftRef.current = next;
    setDraft(next);
  }, []);

  // Server state wins whenever no save is pending (first load, own saves, LineupChanged from SignalR).
  useEffect(() => {
    if (pending.current === 0) adopt(lineup);
  }, [lineup, adopt]);

  const commit = useCallback(
    (change: (current: LineupDraft) => LineupDraft) => {
      const previous = draftRef.current;
      const next = change(previous);
      if (draftsEqual(previous, next)) return;

      draftRef.current = next;
      setDraft(next);
      pending.current += 1;
      setStatus('saving');

      const single = singleSlotChange(previous, next);
      queue.current = queue.current.then(async () => {
        try {
          const saved = single
            ? await lineupApi.assignSlot(teamId, lineup.id, single.slotIndex, single.memberId)
            : await lineupApi.update(teamId, lineup.id, toUpdateInput(next));
          pending.current -= 1;
          queryClient.setQueryData(detailKey, saved);
          if (pending.current === 0) {
            setStatus('saved');
            void queryClient.invalidateQueries({ queryKey: lineupKeys.list(teamId) });
          }
        } catch (error) {
          pending.current -= 1;
          setStatus('error');
          toast.error(getErrorMessage(error));
          if (pending.current === 0) {
            // Roll back to whatever the server actually has.
            const fresh = await queryClient.fetchQuery({
              queryKey: detailKey,
              queryFn: () => lineupApi.get(teamId, lineup.id),
              staleTime: 0,
            });
            adopt(fresh);
          }
        }
      });
    },
    // detailKey is derived from teamId + lineup.id
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [adopt, lineup.id, queryClient, teamId],
  );

  return { draft, commit, status };
}
