import { Camera, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { MemberAvatar } from '@/features/teams/components/MemberAvatar';
import { ProfilePhotoPermissions } from '@/shared/domain/permissions';
import { Button } from '@/shared/ui/Button';
import { Card, CardContent, CardHeader } from '@/shared/ui/Card';
import { ImageDropZone } from '@/shared/ui/ImageDropZone';
import { photoFileName, PROFILE_PHOTO_MAX_SIZE_MB, PROFILE_PHOTO_QUALITY, squareCrop } from '../model/profilePhoto';
import {
  useCurrentUserName,
  useDeleteProfilePhoto,
  usePermission,
  useProfilePhoto,
  useUploadProfilePhoto,
} from '../queries';

const encode = (canvas: HTMLCanvasElement, type: string) =>
  new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, PROFILE_PHOTO_QUALITY));

/**
 * Centre-crops the image to a square and downscales it (see squareCrop), so the upload stays small whatever the
 * camera produced. WEBP where the browser can encode it, JPEG otherwise.
 */
const toSquarePhoto = async (file: File) => {
  const image = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const canvas = document.createElement('canvas');
  try {
    const crop = squareCrop(image.width, image.height);
    canvas.width = canvas.height = crop.outputSize;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Canvas 2D is not available.');
    context.imageSmoothingQuality = 'high';
    context.drawImage(image, crop.x, crop.y, crop.size, crop.size, 0, 0, crop.outputSize, crop.outputSize);

    // A browser that cannot encode WEBP silently returns a PNG instead.
    let blob = await encode(canvas, 'image/webp');
    if (blob?.type !== 'image/webp') {
      // JPEG has no transparency: put white behind the image rather than black.
      context.globalCompositeOperation = 'destination-over';
      context.fillStyle = '#ffffff';
      context.fillRect(0, 0, canvas.width, canvas.height);
      blob = await encode(canvas, 'image/jpeg');
    }
    if (!blob) throw new Error('The photo could not be encoded.');
    return new File([blob], photoFileName(blob.type), { type: blob.type });
  } finally {
    image.close();
  }
};

/** The user's own photo for the squad cards; only shown while the admin has profile photos switched on. */
export function ProfilePhotoCard({ className }: { className?: string }) {
  const { t } = useTranslation();
  const name = useCurrentUserName();
  const canUpdate = usePermission(ProfilePhotoPermissions.Update);
  const { data: photo } = useProfilePhoto();
  const upload = useUploadProfilePhoto();
  const remove = useDeleteProfilePhoto();
  const [preparing, setPreparing] = useState(false);

  if (!photo?.isEnabled) return null;

  const handleFile = async (file: File) => {
    setPreparing(true);
    try {
      upload.mutate(await toSquarePhoto(file));
    } catch {
      toast.error(t('profile.photo.unreadable'));
    } finally {
      setPreparing(false);
    }
  };

  return (
    <Card className={className}>
      <CardHeader icon={<Camera />} title={t('profile.photo.title')} description={t('profile.photo.text')} />
      <CardContent>
        <div className="flex flex-col items-center gap-5 sm:flex-row">
          <MemberAvatar name={name} photoUrl={photo.photoUrl} size="xl" />
          {canUpdate && (
            <div className="w-full flex-1 space-y-3">
              <ImageDropZone
                label={photo.photoUrl ? t('profile.photo.change') : t('profile.photo.drop')}
                maxSizeMb={PROFILE_PHOTO_MAX_SIZE_MB}
                busy={preparing || upload.isPending}
                onFile={(file) => void handleFile(file)}
              />
              {photo.photoUrl && (
                <Button variant="danger-ghost" size="sm" loading={remove.isPending} onClick={() => remove.mutate()}>
                  <Trash2 /> {t('profile.photo.remove')}
                </Button>
              )}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
