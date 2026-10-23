import { ImagePlus, UploadCloud } from 'lucide-react';
import { useRef, useState, type DragEvent, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/shared/lib/cn';

/** The image types every upload endpoint of the API accepts (team logos, profile photos). */
const ACCEPTED_TYPES = ['image/png', 'image/jpeg', 'image/webp'];

/**
 * Click, keyboard or drag & drop picker for a single image. Checks the type and size the API enforces before
 * handing the file over, and shows what is wrong otherwise.
 */
export const ImageDropZone = ({
  label,
  maxSizeMb,
  busy,
  onFile,
}: {
  label: ReactNode;
  maxSizeMb: number;
  busy?: boolean;
  onFile: (file: File) => void;
}) => {
  const { t } = useTranslation();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFile = (file: File | undefined) => {
    if (!file) return;
    if (!ACCEPTED_TYPES.includes(file.type)) {
      setError(t('common.imageUnsupported'));
      return;
    }
    if (file.size > maxSizeMb * 1024 * 1024) {
      setError(t('common.imageTooLarge', { size: maxSizeMb }));
      return;
    }
    setError(null);
    onFile(file);
  };

  const onDrop = (event: DragEvent) => {
    event.preventDefault();
    setDragging(false);
    handleFile(event.dataTransfer.files[0]);
  };

  return (
    <div className="space-y-3">
      <div
        role="button"
        tabIndex={0}
        aria-busy={busy || undefined}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key !== 'Enter' && e.key !== ' ') return;
          e.preventDefault();
          inputRef.current?.click();
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={cn(
          'flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed px-4 py-6 text-center transition',
          dragging ? 'border-primary bg-primary-soft' : 'border-border-strong hover:border-primary hover:bg-surface-2',
        )}
      >
        {busy ? (
          <UploadCloud className="size-7 animate-bounce text-primary" />
        ) : (
          <ImagePlus className="size-7 text-muted" />
        )}
        <span className="text-sm font-medium">{label}</span>
        <span className="text-xs text-muted">{t('common.imageHint', { size: maxSizeMb })}</span>
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED_TYPES.join(',')}
          className="hidden"
          onChange={(e) => {
            handleFile(e.target.files?.[0]);
            e.target.value = '';
          }}
        />
      </div>
      {error && <p className="text-xs font-medium text-danger">{error}</p>}
    </div>
  );
};
