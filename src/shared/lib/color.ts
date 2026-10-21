const HEX_PATTERN = /^#[0-9a-f]{6}$/i;

export const isHexColor = (value: string | null | undefined): value is string =>
  !!value && HEX_PATTERN.test(value);

const toRgb = (hex: string) => {
  const value = parseInt(hex.slice(1), 16);
  return { r: (value >> 16) & 255, g: (value >> 8) & 255, b: value & 255 };
};

/** Black or white, whichever reads better on the given background. */
export const readableTextColor = (background: string | null | undefined) => {
  if (!isHexColor(background)) return '#ffffff';
  const { r, g, b } = toRgb(background);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.6 ? '#0b1220' : '#ffffff';
};

export const withAlpha = (hex: string | null | undefined, alpha: number, fallback = 'rgba(34,197,94,0.15)') => {
  if (!isHexColor(hex)) return fallback;
  const { r, g, b } = toRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

const PALETTE = ['#22c55e', '#0ea5e9', '#f59e0b', '#ef4444', '#a855f7', '#14b8a6', '#ec4899', '#6366f1', '#84cc16'];

/** Stable color for a name (avatars, placeholders). */
export const colorFromString = (value: string) => {
  let hash = 0;
  for (let i = 0; i < value.length; i++) {
    hash = (hash * 31 + value.charCodeAt(i)) | 0;
  }
  return PALETTE[Math.abs(hash) % PALETTE.length];
};

export const initials = (name: string, max = 2) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, max)
    .map((part) => part[0]!.toLocaleUpperCase())
    .join('') || '?';
