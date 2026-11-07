export type ShareOutcome = 'shared' | 'downloaded' | 'cancelled';

type FileSharing = Pick<Navigator, 'canShare' | 'share'>;

const download = (file: File) => {
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = file.name;
  link.click();
  // After the browser has taken the file.
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
};

/**
 * Opens the device's share sheet with the image (Instagram stories, WhatsApp status and the rest) where the browser
 * can share files, which is phones mostly; elsewhere, or when the browser refuses (it may, once the click that asked
 * is too long ago), the image is downloaded instead.
 */
export const shareOrDownloadImage = async (
  file: File,
  text: string,
  sharing: Partial<FileSharing> = navigator,
): Promise<ShareOutcome> => {
  if (sharing.share && sharing.canShare?.({ files: [file] })) {
    try {
      await sharing.share({ files: [file], text });
      return 'shared';
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return 'cancelled';
      if (!(error instanceof DOMException && error.name === 'NotAllowedError')) throw error;
    }
  }

  download(file);
  return 'downloaded';
};
