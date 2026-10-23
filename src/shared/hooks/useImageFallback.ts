import { useState } from 'react';

/**
 * The image URL until it fails to load, then null so the caller shows its fallback. A different URL (e.g. the new
 * version after an upload) is tried again.
 */
export const useImageFallback = (url: string | null | undefined) => {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  return {
    src: url && url !== failedUrl ? url : null,
    onError: () => setFailedUrl(url ?? null),
  };
};
