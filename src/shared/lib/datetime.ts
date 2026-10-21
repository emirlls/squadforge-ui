import { addHours, format, formatDistanceToNowStrict, isValid, parseISO } from 'date-fns';
import { enUS, tr } from 'date-fns/locale';
import i18n from '@/shared/i18n';

const locales = { tr, en: enUS } as const;

const currentLocale = () => locales[(i18n.resolvedLanguage as keyof typeof locales) ?? 'tr'] ?? tr;

/**
 * The API runs with AbpClockOptions.Kind = Utc; values may still arrive without an offset, so treat those as UTC.
 */
export const parseApiDate = (value: string | null | undefined): Date | null => {
  if (!value) return null;
  const hasZone = /([zZ]|[+-]\d{2}:?\d{2})$/.test(value);
  const date = parseISO(hasZone ? value : `${value}Z`);
  return isValid(date) ? date : null;
};

const formatWith = (value: string | Date | null | undefined, pattern: string) => {
  const date = typeof value === 'string' ? parseApiDate(value) : value;
  return date ? format(date, pattern, { locale: currentLocale() }) : '';
};

export const formatDateTime = (value: string | Date | null | undefined) => formatWith(value, 'd MMM yyyy, HH:mm');
export const formatDate = (value: string | Date | null | undefined) => formatWith(value, 'd MMM yyyy');
export const formatTime = (value: string | Date | null | undefined) => formatWith(value, 'HH:mm');
export const formatWeekdayDateTime = (value: string | Date | null | undefined) =>
  formatWith(value, 'EEEE, d MMMM · HH:mm');
export const formatDayMonth = (value: string | Date | null | undefined) => formatWith(value, 'd MMM');

export const formatRelative = (value: string | Date | null | undefined) => {
  const date = typeof value === 'string' ? parseApiDate(value) : value;
  return date ? formatDistanceToNowStrict(date, { addSuffix: true, locale: currentLocale() }) : '';
};

/** Value for <input type="datetime-local"> in the browser's time zone. */
export const toDateTimeLocalInput = (value: Date | string | null | undefined) => {
  const date = typeof value === 'string' ? parseApiDate(value) : value;
  return date ? format(date, "yyyy-MM-dd'T'HH:mm") : '';
};

/** Converts a datetime-local input value to the ISO string the API expects (UTC). */
export const fromDateTimeLocalInput = (value: string | null | undefined) => {
  if (!value) return null;
  const date = new Date(value);
  return isValid(date) ? date.toISOString() : null;
};

export const hoursFromNowInput = (hours: number) => toDateTimeLocalInput(addHours(new Date(), hours));

export const isPast = (value: string | null | undefined) => {
  const date = parseApiDate(value);
  return !!date && date.getTime() < Date.now();
};
