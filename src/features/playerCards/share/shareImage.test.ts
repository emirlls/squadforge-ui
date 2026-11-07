import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { shareOrDownloadImage } from './shareImage';

const file = new File(['png'], 'card.png', { type: 'image/png' });

describe('shareOrDownloadImage', () => {
  let clicked: HTMLAnchorElement[];

  beforeEach(() => {
    clicked = [];
    URL.createObjectURL = vi.fn(() => 'blob:card');
    URL.revokeObjectURL = vi.fn();
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
      clicked.push(this);
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('opens the share sheet with the image where files can be shared', async () => {
    const share = vi.fn().mockResolvedValue(undefined);

    const outcome = await shareOrDownloadImage(file, 'My card', { canShare: () => true, share });

    expect(outcome).toBe('shared');
    expect(share).toHaveBeenCalledWith({ files: [file], text: 'My card' });
    expect(clicked).toHaveLength(0);
  });

  it('counts closing the share sheet as cancelled, without downloading', async () => {
    const share = vi.fn().mockRejectedValue(new DOMException('closed', 'AbortError'));

    expect(await shareOrDownloadImage(file, 'My card', { canShare: () => true, share })).toBe('cancelled');
    expect(clicked).toHaveLength(0);
  });

  it('downloads the image when the browser cannot share files', async () => {
    const outcome = await shareOrDownloadImage(file, 'My card', { canShare: () => false, share: vi.fn() });

    expect(outcome).toBe('downloaded');
    expect(clicked).toHaveLength(1);
    expect(clicked[0]!.download).toBe('card.png');
    expect(clicked[0]!.href).toBe('blob:card');
  });

  it('downloads the image when the browser refuses to share it', async () => {
    const share = vi.fn().mockRejectedValue(new DOMException('no activation', 'NotAllowedError'));

    expect(await shareOrDownloadImage(file, 'My card', { canShare: () => true, share })).toBe('downloaded');
    expect(clicked).toHaveLength(1);
  });
});
