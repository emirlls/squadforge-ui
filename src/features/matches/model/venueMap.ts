/** A point marked on the map; sent as the venue's latitude / longitude (the API takes both or neither). */
export interface GeoPoint {
  latitude: number;
  longitude: number;
}

/** Where the map opens. */
export interface MapView {
  center: GeoPoint;
  zoom: number;
}

/** About 10 cm: finer than anyone can tap on a map. */
export const COORDINATE_DECIMALS = 6;

/** Close enough to see the pitch itself. */
export const POINT_ZOOM = 16;
/** A whole city. */
export const CITY_ZOOM = 12;
/** Türkiye as a whole, when there is neither a marked point nor a team city. */
export const COUNTRY_VIEW: MapView = { center: { latitude: 39, longitude: 35 }, zoom: 6 };

const round = (value: number) => Number(value.toFixed(COORDINATE_DECIMALS));

/**
 * A picked point, rounded to COORDINATE_DECIMALS. The map can be panned past the date line, so the longitude is
 * wrapped and the latitude clamped into the ranges the API accepts (-180..180 / -90..90).
 */
export const toGeoPoint = (latitude: number, longitude: number): GeoPoint => ({
  latitude: round(Math.min(90, Math.max(-90, latitude))),
  longitude: round(((((longitude + 180) % 360) + 360) % 360) - 180),
});

/** "41.008238, 28.978359": latitude first, as map apps take it. */
export const formatGeoPoint = ({ latitude, longitude }: GeoPoint) =>
  `${latitude.toFixed(COORDINATE_DECIMALS)}, ${longitude.toFixed(COORDINATE_DECIMALS)}`;

/** The venue's point, when it has both coordinates. */
export const venuePoint = (
  venue: { latitude: number | null; longitude: number | null } | null | undefined,
): GeoPoint | null =>
  venue?.latitude != null && venue.longitude != null
    ? { latitude: venue.latitude, longitude: venue.longitude }
    : null;

/** The marked point up close, else the centre of the team's city, else the whole country. */
export const initialMapView = (point: GeoPoint | null, city: GeoPoint | null | undefined): MapView => {
  if (point) return { center: point, zoom: POINT_ZOOM };
  if (city) return { center: { latitude: city.latitude, longitude: city.longitude }, zoom: CITY_ZOOM };
  return COUNTRY_VIEW;
};
