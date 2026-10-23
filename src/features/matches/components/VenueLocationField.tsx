import { MapPin, MapPinCheck, Pencil, X } from 'lucide-react';
import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useCities } from '@/features/lookups/queries';
import { cn } from '@/shared/lib/cn';
import { Button } from '@/shared/ui/Button';
import { Dialog, DialogContent } from '@/shared/ui/Dialog';
import { Spinner } from '@/shared/ui/Spinner';
import { formatGeoPoint, initialMapView, type GeoPoint, type MapView } from '../model/venueMap';

const loadVenueMap = () => import('./VenueMap');
const VenueMap = lazy(loadVenueMap);
/** Starts downloading the map (Leaflet) as soon as the user heads for the button. */
const preloadVenueMap = () => void loadVenueMap();

/**
 * 60% of a phone screen, as long as the dialog still fits without scrolling (header, footer and padding take about
 * 15rem); capped on larger screens.
 */
const MAP_SIZE = 'h-[min(60dvh,calc(92dvh_-_15.5rem))] sm:h-[min(60dvh,28rem)]';

/** Picking happens on a draft: only "Save" hands it to the form, closing the dialog any other way drops it. */
function VenueMapDialog({
  point,
  view,
  onSave,
  onClose,
}: {
  point: GeoPoint | null;
  view: MapView;
  onSave: (point: GeoPoint | null) => void;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const [draft, setDraft] = useState(point);

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        size="lg"
        title={t('matches.location.title')}
        description={t('matches.location.hint')}
        footer={
          <>
            <Button variant="secondary" onClick={onClose}>
              {t('common.cancel')}
            </Button>
            {/* Without a point there is nothing to save, unless the existing one was removed. */}
            <Button disabled={!draft && !point} onClick={() => onSave(draft)}>
              {t('common.save')}
            </Button>
          </>
        }
      >
        <Suspense
          fallback={
            <div
              role="status"
              className={cn(
                'flex flex-col items-center justify-center gap-3 rounded-xl border border-border bg-surface-2 text-sm text-muted',
                MAP_SIZE,
              )}
            >
              <Spinner className="size-6 text-primary" />
              {t('matches.location.loading')}
            </div>
          }
        >
          <VenueMap view={view} point={draft} onChange={setDraft} className={MAP_SIZE} />
        </Suspense>
      </DialogContent>
    </Dialog>
  );
}

/**
 * The venue's optional point, marked on a map in a dialog (no coordinates to type, no device location). Opens on
 * the point, else on the team's city, else on the whole country.
 */
export function VenueLocationField({
  value,
  onChange,
  cityCode,
}: {
  value: GeoPoint | null;
  onChange: (value: GeoPoint | null) => void;
  /** The team's city, where the map opens while no point is marked. */
  cityCode?: number | null;
}) {
  const { t } = useTranslation();
  const { city } = useCities();
  const [open, setOpen] = useState(false);
  const container = useRef<HTMLDivElement>(null);
  const restoreFocus = useRef(false);

  // The dialog is not opened by a Radix trigger and the clicked button may be gone (mark ↔ change), so focus is
  // put back on the field's first button once the dialog closes or the point is removed.
  useEffect(() => {
    if (!restoreFocus.current) return;
    restoreFocus.current = false;
    container.current?.querySelector('button')?.focus();
  });

  const close = (next?: GeoPoint | null) => {
    if (next !== undefined) onChange(next);
    restoreFocus.current = true;
    setOpen(false);
  };

  const remove = () => {
    restoreFocus.current = true;
    onChange(null);
  };

  const openProps = {
    onClick: () => setOpen(true),
    onPointerEnter: preloadVenueMap,
    onFocus: preloadVenueMap,
  };

  return (
    <div ref={container}>
      {value ? (
        // The actions wrap under the summary on phones, so the coordinates stay readable.
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border border-border bg-surface-2/60 p-3">
          <div className="flex min-w-48 flex-1 items-center gap-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary-soft text-primary">
              <MapPinCheck className="size-4.5" />
            </span>
            <div className="min-w-0">
              <div className="text-sm font-medium">{t('matches.location.marked')}</div>
              <div className="truncate text-xs text-muted tabular">{formatGeoPoint(value)}</div>
            </div>
          </div>
          <div className="ml-auto flex gap-1">
            <Button variant="ghost" size="sm" {...openProps}>
              <Pencil /> {t('matches.location.change')}
            </Button>
            <Button variant="danger-ghost" size="sm" onClick={remove}>
              <X /> {t('matches.location.remove')}
            </Button>
          </div>
        </div>
      ) : (
        <Button variant="secondary" className="h-auto min-h-10 py-2 whitespace-normal" {...openProps}>
          <MapPin />
          <span>
            {t('matches.location.mark')}{' '}
            <span className="font-normal text-subtle">({t('matches.location.optional')})</span>
          </span>
        </Button>
      )}
      {open && (
        <VenueMapDialog
          point={value}
          view={initialMapView(value, city(cityCode))}
          onSave={close}
          onClose={() => close()}
        />
      )}
    </div>
  );
}
