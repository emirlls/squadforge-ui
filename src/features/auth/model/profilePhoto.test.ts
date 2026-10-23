import { describe, expect, it } from 'vitest';
import { photoFileName, PROFILE_PHOTO_SIZE, squareCrop } from './profilePhoto';

describe('squareCrop', () => {
  it('takes the centred square of a landscape photo and downscales it to the limit', () => {
    expect(squareCrop(4000, 3000)).toEqual({ x: 500, y: 0, size: 3000, outputSize: PROFILE_PHOTO_SIZE });
  });

  it('takes the centred square of a portrait photo', () => {
    expect(squareCrop(1080, 1920)).toEqual({ x: 0, y: 420, size: 1080, outputSize: 512 });
  });

  it('keeps a square photo whole', () => {
    expect(squareCrop(800, 800)).toEqual({ x: 0, y: 0, size: 800, outputSize: 512 });
  });

  it('never upscales a small photo', () => {
    expect(squareCrop(300, 400)).toEqual({ x: 0, y: 50, size: 300, outputSize: 300 });
    expect(squareCrop(512, 512).outputSize).toBe(512);
  });

  it('rounds an odd margin down to whole pixels', () => {
    expect(squareCrop(1001, 600)).toEqual({ x: 200, y: 0, size: 600, outputSize: 512 });
  });

  it('honours a custom limit', () => {
    expect(squareCrop(1000, 2000, 256)).toEqual({ x: 0, y: 500, size: 1000, outputSize: 256 });
  });

  it('rejects images without pixels', () => {
    expect(() => squareCrop(0, 100)).toThrow(RangeError);
    expect(() => squareCrop(100, Number.NaN)).toThrow(RangeError);
  });
});

describe('photoFileName', () => {
  it('names the file after the encoded type', () => {
    expect(photoFileName('image/webp')).toBe('profile-photo.webp');
    expect(photoFileName('image/jpeg')).toBe('profile-photo.jpg');
  });
});
