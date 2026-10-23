import { describe, expect, it } from 'vitest';
import {
  CITY_ZOOM,
  COUNTRY_VIEW,
  formatGeoPoint,
  initialMapView,
  POINT_ZOOM,
  toGeoPoint,
  venuePoint,
} from './venueMap';

describe('toGeoPoint', () => {
  it('rounds to six decimals', () => {
    expect(toGeoPoint(41.00823812345, 28.97835987654)).toEqual({ latitude: 41.008238, longitude: 28.97836 });
  });

  it('wraps the longitude and clamps the latitude into the API ranges', () => {
    expect(toGeoPoint(39, 395)).toEqual({ latitude: 39, longitude: 35 });
    expect(toGeoPoint(39, -325)).toEqual({ latitude: 39, longitude: 35 });
    expect(toGeoPoint(95, 10)).toEqual({ latitude: 90, longitude: 10 });
    expect(toGeoPoint(-95, 10)).toEqual({ latitude: -90, longitude: 10 });
  });
});

describe('formatGeoPoint', () => {
  it('shows latitude first with six decimals', () => {
    expect(formatGeoPoint({ latitude: 41.0082, longitude: 28.9784 })).toBe('41.008200, 28.978400');
  });
});

describe('venuePoint', () => {
  it('needs both coordinates', () => {
    expect(venuePoint({ latitude: 41, longitude: 29 })).toEqual({ latitude: 41, longitude: 29 });
    expect(venuePoint({ latitude: 41, longitude: null })).toBeNull();
    expect(venuePoint({ latitude: null, longitude: 29 })).toBeNull();
    expect(venuePoint(null)).toBeNull();
  });

  it('keeps zero coordinates', () => {
    expect(venuePoint({ latitude: 0, longitude: 0 })).toEqual({ latitude: 0, longitude: 0 });
  });
});

describe('initialMapView', () => {
  const istanbul = { code: 34, name: 'İstanbul', latitude: 41.0082, longitude: 28.9784 };

  it('opens on the marked point first', () => {
    const point = { latitude: 40.99, longitude: 29.03 };
    expect(initialMapView(point, istanbul)).toEqual({ center: point, zoom: POINT_ZOOM });
  });

  it('falls back to the team city centre', () => {
    expect(initialMapView(null, istanbul)).toEqual({
      center: { latitude: 41.0082, longitude: 28.9784 },
      zoom: CITY_ZOOM,
    });
  });

  it('shows the whole country without a point or a city', () => {
    expect(initialMapView(null, undefined)).toEqual(COUNTRY_VIEW);
    expect(initialMapView(null, null)).toEqual(COUNTRY_VIEW);
  });
});
