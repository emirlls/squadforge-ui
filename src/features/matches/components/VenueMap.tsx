import 'leaflet/dist/leaflet.css';
import './VenueMap.css';
import {
  divIcon,
  type LeafletEventHandlerFnMap,
  type Map as LeafletMap,
  type Marker as LeafletMarker,
} from 'leaflet';
import { Crosshair, Plus, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AttributionControl, MapContainer, Marker, TileLayer, useMap, useMapEvents, ZoomControl } from 'react-leaflet';
import { cn } from '@/shared/lib/cn';
import { Button } from '@/shared/ui/Button';
import { toGeoPoint, type GeoPoint, type MapView } from '../model/venueMap';

const TILE_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
/** Required by the OpenStreetMap tile usage policy. */
const TILE_ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';
/** Leaflet's credit as a plain link, without the flag icon its default prefix carries. */
const ATTRIBUTION_PREFIX = '<a href="https://leafletjs.com">Leaflet</a>';
const MAX_ZOOM = 19;
/** Above Leaflet's panes and controls (z-index up to 1000). */
const OVERLAY_BUTTON = 'absolute z-[1000] shadow-card';

/** An SVG pin styled in VenueMap.css (no marker image assets); its tip sits on the point. */
const pin = divIcon({
  className: 'venue-pin',
  html: '<svg viewBox="0 0 32 40" aria-hidden="true"><path d="M16 1C7.7 1 1 7.6 1 15.8 1 26.6 16 39 16 39s15-12.4 15-23.2C31 7.6 24.3 1 16 1Z"/><circle cx="16" cy="15.5" r="5.5"/></svg>',
  iconSize: [32, 40],
  iconAnchor: [16, 39],
});

const toPoint = ({ lat, lng }: { lat: number; lng: number }) => toGeoPoint(lat, lng);

/** A click or tap places the marker there (or moves it). */
function PickOnClick({ onPick }: { onPick: (point: GeoPoint) => void }) {
  useMapEvents({ click: (event) => onPick(toPoint(event.latlng)) });
  return null;
}

/** Leaflet measures its container once; the dialog can still resize (rotation, on-screen keyboard). */
function TrackContainerSize() {
  const map = useMap();
  useEffect(() => {
    const observer = new ResizeObserver(() => map.invalidateSize());
    observer.observe(map.getContainer());
    return () => observer.disconnect();
  }, [map]);
  return null;
}

/**
 * OpenStreetMap with one draggable pin, loaded on demand (Leaflet stays out of the main bundle). Keyboard users pan
 * with the arrow keys and mark the centre, shown by a crosshair while the map has focus.
 */
export default function VenueMap({
  view,
  point,
  onChange,
  className,
}: {
  view: MapView;
  point: GeoPoint | null;
  onChange: (point: GeoPoint | null) => void;
  className?: string;
}) {
  const { t } = useTranslation();
  const [map, setMap] = useState<LeafletMap | null>(null);
  const markerEvents = useMemo<LeafletEventHandlerFnMap>(
    () => ({ dragend: (event) => onChange(toPoint((event.target as LeafletMarker).getLatLng())) }),
    [onChange],
  );

  const clear = () => {
    onChange(null);
    // The button disappears with the pin; the map keeps the focus.
    map?.getContainer().focus();
  };

  return (
    <div className="relative isolate">
      <MapContainer
        ref={setMap}
        center={[view.center.latitude, view.center.longitude]}
        zoom={view.zoom}
        maxZoom={MAX_ZOOM}
        zoomControl={false}
        attributionControl={false}
        className={cn('venue-map peer w-full rounded-xl', className)}
      >
        <AttributionControl prefix={ATTRIBUTION_PREFIX} />
        <TileLayer url={TILE_URL} attribution={TILE_ATTRIBUTION} maxZoom={MAX_ZOOM} />
        <ZoomControl
          position="topleft"
          zoomInTitle={t('matches.location.zoomIn')}
          zoomOutTitle={t('matches.location.zoomOut')}
        />
        <PickOnClick onPick={onChange} />
        <TrackContainerSize />
        {point && (
          <Marker
            position={[point.latitude, point.longitude]}
            icon={pin}
            draggable
            title={t('matches.location.title')}
            eventHandlers={markerEvents}
          />
        )}
      </MapContainer>
      <Plus
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 z-[1000] size-7 -translate-1/2 text-black opacity-0 drop-shadow-[0_0_2px_white] transition-opacity peer-focus-visible:opacity-100"
      />
      <Button
        size="sm"
        variant="secondary"
        disabled={!map}
        onClick={() => map && onChange(toPoint(map.getCenter()))}
        className={cn(OVERLAY_BUTTON, 'top-2.5 right-2.5')}
      >
        <Crosshair /> {t('matches.location.markCentre')}
      </Button>
      {point && (
        <Button
          size="sm"
          variant="secondary"
          onClick={clear}
          className={cn(OVERLAY_BUTTON, 'bottom-2.5 left-2.5 text-danger')}
        >
          <Trash2 /> {t('matches.location.clear')}
        </Button>
      )}
    </div>
  );
}
