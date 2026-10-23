/** Mirrors ProfilePhotoConstants on the API: the largest file it accepts, checked before cropping. */
export const PROFILE_PHOTO_MAX_SIZE_MB = 5;

/** Photos are uploaded as squares of at most this many pixels a side. */
export const PROFILE_PHOTO_SIZE = 512;

/** Encoder quality for WEBP and the JPEG fallback. */
export const PROFILE_PHOTO_QUALITY = 0.9;

export interface SquareCrop {
  /** Top-left corner of the square in the source image. */
  x: number;
  y: number;
  /** Side of the square in the source image. */
  size: number;
  /** Side of the encoded image: the square downscaled to the limit, never upscaled. */
  outputSize: number;
}

/** The largest centred square of a width × height image and the size to encode it at. */
export const squareCrop = (width: number, height: number, maxSize = PROFILE_PHOTO_SIZE): SquareCrop => {
  if (!(width >= 1 && height >= 1 && maxSize >= 1)) {
    throw new RangeError(`Cannot crop a ${width}x${height} image to ${maxSize}px.`);
  }
  const size = Math.floor(Math.min(width, height));
  return {
    x: Math.floor((width - size) / 2),
    y: Math.floor((height - size) / 2),
    size,
    outputSize: Math.min(size, Math.floor(maxSize)),
  };
};

/** Name of the uploaded file for the encoded type (the API checks the content, the name only helps debugging). */
export const photoFileName = (type: string) => (type === 'image/webp' ? 'profile-photo.webp' : 'profile-photo.jpg');
