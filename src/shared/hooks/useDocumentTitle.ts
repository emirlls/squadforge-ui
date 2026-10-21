import { useEffect } from 'react';

export const useDocumentTitle = (title: string | null | undefined) => {
  useEffect(() => {
    document.title = title ? `${title} · SquadForge` : 'SquadForge';
  }, [title]);
};
