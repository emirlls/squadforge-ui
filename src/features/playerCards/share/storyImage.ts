import {
  playerCardTierPalettes,
  type PlayerCardTierPalette,
} from '@/features/teams/components/playerCardTiers';
import { SHIRT_PATH, SHIRT_VIEWBOX } from '@/features/teams/model/shirt';
import { readableTextColor } from '@/shared/lib/color';
import type { RatingTier } from '@/shared/lib/format';
import { coverFit, cssGradientLine, fitFontSize, type Box } from './canvasGeometry';

/** What the shareable image shows; texts arrive translated and formatted. */
export interface PlayerCardStory {
  name: string;
  rating: string;
  /** Position code, e.g. "ST". */
  position: string;
  shirtNumber: number | null;
  shirtColor: string;
  tier: RatingTier;
  skills: { label: string; value: string }[];
  heading: string;
  footer: string;
  /** The site's address, in the card's corner and under it. */
  site: string;
  /** For upper-casing ("i" → "İ" in Turkish). */
  language: string;
  photo: ImageBitmap | null;
}

/** Instagram story / WhatsApp status size (9:16). */
const WIDTH = 1080;
const HEIGHT = 1920;

/** Stories put the account header and the reply bar over roughly the top and bottom 250 px; nothing important there. */
const CARD: Box = { x: 160, y: 440, width: 760, height: 1020 };
const CARD_RADIUS = 64;
const CARD_PADDING = 64;

const DISPLAY_FONT = '"Barlow Condensed", "Inter", sans-serif';
const TEXT_FONT = '"Inter", sans-serif';
const BRAND_GREEN = '#22c55e';
const BACKGROUND = '#06090c';
const MUTED = '#8d9aab';
const FOREGROUND = '#e7edf4';

/** Every face and weight the image uses, with Turkish letters so their font subset loads too. */
const FONTS = [
  `800 190px ${DISPLAY_FONT}`,
  `700 60px ${DISPLAY_FONT}`,
  `600 44px ${DISPLAY_FONT}`,
  `700 46px ${TEXT_FONT}`,
  `600 30px ${TEXT_FONT}`,
  `500 38px ${TEXT_FONT}`,
];
const FONT_SAMPLE = 'AZaz09 ĞÜŞİÖÇğüşıöç';

const LOGO_URL = '/favicon.svg';

const loadImage = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`${src} could not be loaded.`));
    image.src = src;
  });

const setLetterSpacing = (ctx: CanvasRenderingContext2D, value: string) => {
  // Not in every browser yet; without it the text is only a little tighter.
  if ('letterSpacing' in ctx) ctx.letterSpacing = value;
};

const roundedRect = (ctx: CanvasRenderingContext2D, box: Box, radius: number) => {
  const { x, y, width, height } = box;
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + width, y, x + width, y + height, radius);
  ctx.arcTo(x + width, y + height, x, y + height, radius);
  ctx.arcTo(x, y + height, x, y, radius);
  ctx.arcTo(x, y, x + width, y, radius);
  ctx.closePath();
};

const tierGradient = (ctx: CanvasRenderingContext2D, palette: PlayerCardTierPalette, box: Box) => {
  const line = cssGradientLine(palette.angle, box, palette.stops);
  const gradient = ctx.createLinearGradient(line.x0, line.y0, line.x1, line.y1);
  line.stops.forEach(({ offset, color }) => gradient.addColorStop(offset, color));
  return gradient;
};

const drawBackground = (ctx: CanvasRenderingContext2D, palette: PlayerCardTierPalette) => {
  ctx.fillStyle = BACKGROUND;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  const glowColor = palette.stops[palette.stops.length - 1]?.[1] ?? BRAND_GREEN;
  const glow = ctx.createRadialGradient(WIDTH / 2, 950, 0, WIDTH / 2, 950, 760);
  glow.addColorStop(0, `${glowColor}66`);
  glow.addColorStop(1, `${glowColor}00`);
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // A pitch's halfway line and centre circle, barely there.
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 950);
  ctx.lineTo(WIDTH, 950);
  ctx.moveTo(WIDTH / 2 + 330, 950);
  ctx.arc(WIDTH / 2, 950, 330, 0, Math.PI * 2);
  ctx.stroke();
};

const drawBrand = (ctx: CanvasRenderingContext2D, logo: HTMLImageElement | null) => {
  const logoSize = 72;
  const gap = 20;
  ctx.font = `800 64px ${DISPLAY_FONT}`;
  setLetterSpacing(ctx, '1px');
  const squad = ctx.measureText('SQUAD').width;
  const forge = ctx.measureText('FORGE').width;
  const total = (logo ? logoSize + gap : 0) + squad + forge;
  let x = (WIDTH - total) / 2;
  const baseline = 322;

  if (logo) {
    ctx.drawImage(logo, x, baseline - 58, logoSize, logoSize);
    x += logoSize + gap;
  }
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('SQUAD', x, baseline);
  ctx.fillStyle = BRAND_GREEN;
  ctx.fillText('FORGE', x + squad, baseline);
};

const drawCenteredText = (
  ctx: CanvasRenderingContext2D,
  text: string,
  y: number,
  font: (size: number) => string,
  size: { start: number; min: number },
  maxWidth: number,
) => {
  const fitted = fitFontSize(
    (candidate) => {
      ctx.font = font(candidate);
      return ctx.measureText(text).width;
    },
    maxWidth,
    size.start,
    size.min,
  );
  ctx.font = font(fitted);
  ctx.textAlign = 'center';
  ctx.fillText(text, WIDTH / 2, y, maxWidth);
};

const drawShirt = (
  ctx: CanvasRenderingContext2D,
  story: PlayerCardStory,
  x: number,
  y: number,
  size: number,
) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / SHIRT_VIEWBOX, size / SHIRT_VIEWBOX);
  const shirt = new Path2D(SHIRT_PATH);
  ctx.shadowColor = 'rgba(0, 0, 0, 0.35)';
  ctx.shadowBlur = 6;
  ctx.fillStyle = story.shirtColor;
  ctx.fill(shirt);
  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
  ctx.lineWidth = 1.5;
  ctx.lineJoin = 'round';
  ctx.stroke(shirt);
  ctx.restore();

  if (story.shirtNumber == null) return;
  ctx.font = `800 ${Math.round(size * 0.3)}px ${DISPLAY_FONT}`;
  ctx.fillStyle = readableTextColor(story.shirtColor);
  ctx.textAlign = 'center';
  ctx.fillText(String(story.shirtNumber), x + size / 2, y + size * 0.68);
};

/** The photo as the card's art in the top right, fading into the card to the left and downwards, as on the app. */
const drawPhoto = (ctx: CanvasRenderingContext2D, photo: ImageBitmap) => {
  const art: Box = { x: 0, y: 0, width: CARD.width * 0.75, height: CARD.height * 0.5 };
  const layer = document.createElement('canvas');
  layer.width = art.width;
  layer.height = art.height;
  const layerCtx = layer.getContext('2d');
  if (!layerCtx) return;

  const fit = coverFit(photo.width, photo.height, art);
  layerCtx.drawImage(photo, fit.x, fit.y, fit.width, fit.height);
  layerCtx.globalCompositeOperation = 'destination-in';
  const fromLeft = layerCtx.createLinearGradient(0, 0, art.width * 0.45, 0);
  fromLeft.addColorStop(0, 'rgba(0, 0, 0, 0)');
  fromLeft.addColorStop(1, 'rgba(0, 0, 0, 1)');
  layerCtx.fillStyle = fromLeft;
  layerCtx.fillRect(0, 0, art.width, art.height);
  const downwards = layerCtx.createLinearGradient(0, art.height * 0.5, 0, art.height);
  downwards.addColorStop(0, 'rgba(0, 0, 0, 1)');
  downwards.addColorStop(1, 'rgba(0, 0, 0, 0)');
  layerCtx.fillStyle = downwards;
  layerCtx.fillRect(0, 0, art.width, art.height);

  ctx.drawImage(layer, CARD.x + CARD.width - art.width, CARD.y);
};

const drawCard = (ctx: CanvasRenderingContext2D, story: PlayerCardStory, palette: PlayerCardTierPalette) => {
  const left = CARD.x + CARD_PADDING;
  const innerWidth = CARD.width - CARD_PADDING * 2;

  ctx.save();
  roundedRect(ctx, CARD, CARD_RADIUS);
  ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
  ctx.shadowBlur = 90;
  ctx.shadowOffsetY = 30;
  ctx.fillStyle = tierGradient(ctx, palette, CARD);
  ctx.fill();
  ctx.restore();

  ctx.save();
  roundedRect(ctx, CARD, CARD_RADIUS);
  ctx.clip();
  const glare = ctx.createRadialGradient(
    CARD.x + CARD.width - 60,
    CARD.y + 40,
    0,
    CARD.x + CARD.width - 60,
    CARD.y + 40,
    320,
  );
  glare.addColorStop(0, 'rgba(255, 255, 255, 0.16)');
  glare.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = glare;
  ctx.fillRect(CARD.x, CARD.y, CARD.width, CARD.height);
  if (story.photo) drawPhoto(ctx, story.photo);
  ctx.restore();

  ctx.save();
  roundedRect(ctx, CARD, CARD_RADIUS);
  ctx.strokeStyle = palette.border;
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.restore();

  ctx.fillStyle = palette.text;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.shadowColor = story.photo ? 'rgba(0, 0, 0, 0.45)' : 'transparent';
  ctx.shadowBlur = story.photo ? 16 : 0;
  ctx.font = `800 190px ${DISPLAY_FONT}`;
  setLetterSpacing(ctx, '0px');
  ctx.fillText(story.rating, left, CARD.y + 230);
  ctx.font = `700 60px ${DISPLAY_FONT}`;
  setLetterSpacing(ctx, '6px');
  ctx.globalAlpha = 0.9;
  ctx.fillText(story.position, left, CARD.y + 310);
  ctx.globalAlpha = 1;
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;

  if (story.photo) drawShirt(ctx, story, left, CARD.y + 360, 130);
  else drawShirt(ctx, story, WIDTH / 2 - 145, CARD.y + 320, 290);

  ctx.fillStyle = palette.text;
  setLetterSpacing(ctx, '2px');
  drawCenteredText(
    ctx,
    story.name.toLocaleUpperCase(story.language),
    CARD.y + 730,
    (size) => `700 ${size}px ${DISPLAY_FONT}`,
    { start: 84, min: 44 },
    innerWidth,
  );

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(left, CARD.y + 778);
  ctx.lineTo(left + innerWidth, CARD.y + 778);
  ctx.stroke();

  const columnWidth = innerWidth / 3;
  story.skills.forEach((skill, index) => {
    const x = left + (index % 3) * columnWidth;
    const y = CARD.y + 846 + Math.floor(index / 3) * 74;
    ctx.fillStyle = palette.text;
    ctx.globalAlpha = 0.75;
    ctx.textAlign = 'left';
    ctx.font = `600 44px ${DISPLAY_FONT}`;
    setLetterSpacing(ctx, '1px');
    ctx.fillText(skill.label, x, y);
    ctx.globalAlpha = 1;
    ctx.textAlign = 'right';
    ctx.font = `700 46px ${TEXT_FONT}`;
    setLetterSpacing(ctx, '0px');
    ctx.fillText(skill.value, x + columnWidth - 28, y);
  });

  ctx.globalAlpha = 0.75;
  ctx.textAlign = 'right';
  ctx.font = `600 30px ${TEXT_FONT}`;
  ctx.fillText(story.site, CARD.x + CARD.width - 44, CARD.y + CARD.height - 30);
  ctx.globalAlpha = 1;
};

const drawFooter = (ctx: CanvasRenderingContext2D, story: PlayerCardStory) => {
  ctx.fillStyle = FOREGROUND;
  setLetterSpacing(ctx, '0px');
  drawCenteredText(
    ctx,
    story.footer,
    1572,
    (size) => `500 ${size}px ${TEXT_FONT}`,
    { start: 38, min: 28 },
    860,
  );
  ctx.fillStyle = BRAND_GREEN;
  setLetterSpacing(ctx, '2px');
  drawCenteredText(
    ctx,
    story.site,
    1644,
    (size) => `700 ${size}px ${DISPLAY_FONT}`,
    { start: 52, min: 40 },
    860,
  );
};

const toPng = (canvas: HTMLCanvasElement) =>
  new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('The image could not be encoded.'))),
      'image/png',
    ),
  );

/** The player card as a 1080x1920 PNG for stories and statuses, in the app's fonts and the card's tier colours. */
export const renderPlayerCardStory = async (story: PlayerCardStory): Promise<Blob> => {
  await Promise.all(FONTS.map((font) => document.fonts.load(font, FONT_SAMPLE)));
  const logo = await loadImage(LOGO_URL).catch(() => null);

  const canvas = document.createElement('canvas');
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D is not available.');

  const palette = playerCardTierPalettes[story.tier];
  drawBackground(ctx, palette);
  drawBrand(ctx, logo);
  ctx.fillStyle = MUTED;
  setLetterSpacing(ctx, '8px');
  drawCenteredText(
    ctx,
    story.heading.toLocaleUpperCase(story.language),
    400,
    (size) => `600 ${size}px ${DISPLAY_FONT}`,
    { start: 40, min: 28 },
    860,
  );
  drawCard(ctx, story, palette);
  drawFooter(ctx, story);
  return toPng(canvas);
};
