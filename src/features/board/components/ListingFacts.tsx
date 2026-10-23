import { CalendarClock, Hourglass, MapPin, Users } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useCities } from '@/features/lookups/queries';
import { cn } from '@/shared/lib/cn';
import { formatDateTime, formatWeekdayDateTime } from '@/shared/lib/datetime';
import { listingTiming } from '../model/listing';
import type { BoardListing } from '../types';

/** When (the game, or until when it is open), where and how many players a listing is about. */
export function ListingFacts({
  listing,
  showCity,
  className,
}: {
  listing: BoardListing;
  /** Adds the city to the place, for lists that are not of one city. */
  showCity?: boolean;
  className?: string;
}) {
  const { t } = useTranslation();
  const { cityName } = useCities();
  const timing = listingTiming(listing);
  const when = formatWeekdayDateTime(timing.at);
  const place = [listing.location, showCity ? cityName(listing.cityCode) : null].filter(Boolean).join(' · ');

  return (
    <ul
      className={cn(
        'flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted [&_svg]:size-4 [&_svg]:shrink-0',
        className,
      )}
    >
      <li className="inline-flex items-center gap-1.5">
        {timing.kind === 'game' ? <CalendarClock /> : <Hourglass />}
        <time dateTime={timing.at} title={formatDateTime(timing.at)}>
          {timing.kind === 'game' ? when : t('board.openUntil', { when })}
        </time>
      </li>
      {place && (
        <li className="inline-flex min-w-0 items-center gap-1.5">
          <MapPin /> <span className="truncate">{place}</span>
        </li>
      )}
      <li className="inline-flex items-center gap-1.5">
        <Users /> {t('board.playersNeeded', { count: listing.playersNeeded })}
      </li>
    </ul>
  );
}
