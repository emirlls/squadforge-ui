import { describe, expect, it } from 'vitest';
import { coverFit, cssGradientLine, fitFontSize } from './canvasGeometry';

const box = { x: 0, y: 0, width: 200, height: 100 };

describe('cssGradientLine', () => {
  it('runs left to right through the middle at 90deg', () => {
    const line = cssGradientLine(90, box, [
      [0, '#000'],
      [100, '#fff'],
    ]);
    expect(line.x0).toBeCloseTo(0);
    expect(line.y0).toBeCloseTo(50);
    expect(line.x1).toBeCloseTo(200);
    expect(line.y1).toBeCloseTo(50);
    expect(line.stops).toEqual([
      { offset: 0, color: '#000' },
      { offset: 1, color: '#fff' },
    ]);
  });

  it('runs bottom to top at 0deg', () => {
    const line = cssGradientLine(0, box, [
      [0, '#000'],
      [100, '#fff'],
    ]);
    expect(line.y0).toBeCloseTo(100);
    expect(line.y1).toBeCloseTo(0);
  });

  it('stretches the line for stops past 100%, so the visible part looks as in CSS', () => {
    const line = cssGradientLine(90, box, [
      [0, '#000'],
      [50, '#888'],
      [200, '#fff'],
    ]);
    expect(line.x1).toBeCloseTo(400);
    expect(line.stops.map((stop) => stop.offset)).toEqual([0, 0.25, 1]);
  });
});

describe('fitFontSize', () => {
  it('shrinks until the text fits, but not below the minimum', () => {
    const measure = (size: number) => size * 10;
    expect(fitFontSize(measure, 700, 84, 40)).toBe(70);
    expect(fitFontSize(measure, 100, 84, 40)).toBe(40);
    expect(fitFontSize(measure, 2000, 84, 40)).toBe(84);
  });
});

describe('coverFit', () => {
  it('fills the box and centres the overflow', () => {
    expect(coverFit(100, 100, { x: 10, y: 0, width: 200, height: 100 })).toEqual({
      x: 10,
      y: -50,
      width: 200,
      height: 200,
    });
  });
});
