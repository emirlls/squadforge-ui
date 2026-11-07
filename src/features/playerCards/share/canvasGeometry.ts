import type { GradientStop } from '@/features/teams/components/playerCardTiers';

export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface GradientLine {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  /** Canvas offsets (0-1) along the line, one per stop. */
  stops: { offset: number; color: string }[];
}

/**
 * A CSS `linear-gradient(<angle>deg, ...)` over `box` as canvas coordinates. CSS measures 0deg as "to top" and runs
 * the line through the box centre with the length that makes the corners hit 0% and 100%. Stops past 100% (the
 * card tiers use them to soften the end colour) are kept by stretching the line instead.
 */
export const cssGradientLine = (angle: number, box: Box, stops: readonly GradientStop[]): GradientLine => {
  const radians = (angle * Math.PI) / 180;
  const dx = Math.sin(radians);
  const dy = -Math.cos(radians);
  const length = Math.abs(box.width * dx) + Math.abs(box.height * dy);
  const span = Math.max(100, ...stops.map(([percent]) => percent));

  const x0 = box.x + box.width / 2 - (dx * length) / 2;
  const y0 = box.y + box.height / 2 - (dy * length) / 2;
  const reach = (length * span) / 100;

  return {
    x0,
    y0,
    x1: x0 + dx * reach,
    y1: y0 + dy * reach,
    stops: stops.map(([percent, color]) => ({ offset: percent / span, color })),
  };
};

/** The largest font size from `start` down to `min` at which `measure` fits `maxWidth`. */
export const fitFontSize = (
  measure: (size: number) => number,
  maxWidth: number,
  start: number,
  min: number,
) => {
  let size = start;
  while (size > min && measure(size) > maxWidth) size -= 2;
  return size;
};

/** Scale and offset that make an image cover `box` entirely, cropping what sticks out (CSS object-fit: cover). */
export const coverFit = (imageWidth: number, imageHeight: number, box: Box): Box => {
  const scale = Math.max(box.width / imageWidth, box.height / imageHeight);
  const width = imageWidth * scale;
  const height = imageHeight * scale;
  return { x: box.x + (box.width - width) / 2, y: box.y + (box.height - height) / 2, width, height };
};
