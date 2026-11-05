import { describe, expect, it } from 'vitest';
import { ratingTier, type RatingTier } from '@/shared/lib/format';
import { randomCard, SCORE_RANGE, showcaseSkills, tierRanges } from './showcaseCard';

const isOneDecimal = (value: number) => Math.abs(value * 10 - Math.round(value * 10)) < 1e-9;

describe('randomCard', () => {
  it('draws the overall between 5 and 10 with one decimal', () => {
    for (let i = 0; i < 500; i++) {
      const card = randomCard();
      expect(card.overall).toBeGreaterThanOrEqual(SCORE_RANGE[0]);
      expect(card.overall).toBeLessThanOrEqual(SCORE_RANGE[1]);
      expect(isOneDecimal(card.overall)).toBe(true);
    }
  });

  it('covers both ends of the range', () => {
    expect(randomCard(SCORE_RANGE, () => 0).overall).toBe(5);
    expect(randomCard(SCORE_RANGE, () => 0.9999).overall).toBe(10);
  });

  it.each(Object.keys(tierRanges) as RatingTier[])('lands in the %s tier when asked for it', (tier) => {
    for (let i = 0; i < 200; i++) expect(ratingTier(randomCard(tierRanges[tier]).overall)).toBe(tier);
  });

  it('keeps skills within 1-10 and votes within 6-24', () => {
    for (let i = 0; i < 500; i++) {
      const card = randomCard();
      expect(card.skills).toHaveLength(showcaseSkills.length);
      for (const skill of card.skills) {
        expect(skill).toBeGreaterThanOrEqual(1);
        expect(skill).toBeLessThanOrEqual(10);
        expect(isOneDecimal(skill)).toBe(true);
      }
      expect(card.votes).toBeGreaterThanOrEqual(6);
      expect(card.votes).toBeLessThanOrEqual(24);
    }
  });
});
