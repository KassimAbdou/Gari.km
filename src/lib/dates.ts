const MS_PER_DAY = 24 * 60 * 60 * 1000;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/** Reusable date-format options (subset of Intl.DateTimeFormatOptions). */
export type DateFormatOptions = Intl.DateTimeFormatOptions;

const DEFAULT_LOCALE = 'fr-FR';

export function isValidIsoDate(value: string | null | undefined): value is string {
  if (!value || !ISO_DATE.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function todayIso(): string {
  return toIsoDate(new Date());
}

export function toIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  const day = `${date.getDate()}`.padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function addDays(isoDate: string, days: number): string {
  if (!isValidIsoDate(isoDate)) return todayIso();
  const date = new Date(`${isoDate}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function parseIsoDate(isoDate: string): Date | null {
  if (!isValidIsoDate(isoDate)) return null;
  const date = new Date(`${isoDate}T00:00:00Z`);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function calculateRentalDays(startDate: string, endDate: string): number {
  const start = parseIsoDate(startDate);
  const end = parseIsoDate(endDate);
  if (!start || !end) return 1;
  const diff = Math.round((end.getTime() - start.getTime()) / MS_PER_DAY);
  return Math.max(1, diff);
}

function formatWithLocale(
  dateStr: string,
  locale: string,
  options: Intl.DateTimeFormatOptions
): string {
  const parsed = parseIsoDate(dateStr);
  if (!parsed) return '—';
  try {
    return new Intl.DateTimeFormat(locale, { ...options, timeZone: 'UTC' }).format(parsed);
  } catch {
    return new Intl.DateTimeFormat(DEFAULT_LOCALE, { ...options, timeZone: 'UTC' }).format(parsed);
  }
}

/** Localized short date. `formatDateFr` kept for backwards compatibility. */
export function formatDateShort(
  dateStr: string,
  locale: string = DEFAULT_LOCALE,
  options: Intl.DateTimeFormatOptions = { day: '2-digit', month: 'short', year: 'numeric' }
): string {
  return formatWithLocale(dateStr, locale, options);
}

export function formatDateFr(
  dateStr: string,
  options: Intl.DateTimeFormatOptions = { day: '2-digit', month: 'short', year: 'numeric' }
): string {
  return formatWithLocale(dateStr, DEFAULT_LOCALE, options);
}

export function formatDateLongFr(dateStr: string): string {
  return formatDateFr(dateStr, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

/** Localized long date (weekday, day, month, year). */
export function formatDateLong(dateStr: string, locale: string = DEFAULT_LOCALE): string {
  return formatWithLocale(dateStr, locale, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function formatDateRange(
  startDate: string,
  endDate: string,
  locale: string = DEFAULT_LOCALE,
  confirmLabel = 'Dates à confirmer'
): string {
  const start = parseIsoDate(startDate);
  const end = parseIsoDate(endDate);
  if (!start || !end) return confirmLabel;

  const sameYear = start.getUTCFullYear() === end.getUTCFullYear();
  const sameMonth = sameYear && start.getUTCMonth() === end.getUTCMonth();

  if (sameMonth) {
    const monthYear = new Intl.DateTimeFormat(locale, {
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC',
    }).format(end);
    return `${start.getUTCDate()} – ${end.getUTCDate()} ${monthYear}`;
  }

  return `${formatWithLocale(startDate, locale, { day: 'numeric', month: 'short' })} → ${formatWithLocale(
    endDate,
    locale,
    { day: 'numeric', month: 'short', year: 'numeric' }
  )}`;
}

export function defaultSearchDates(): { startDate: string; endDate: string } {
  const startDate = addDays(todayIso(), 1);
  return { startDate, endDate: addDays(startDate, 4) };
}

export function isPastDate(isoDate: string): boolean {
  return isValidIsoDate(isoDate) && isoDate < todayIso();
}

export function toIcsDate(isoDate: string): string {
  return isoDate.replaceAll('-', '');
}

export function nextIcsDate(isoDate: string): string {
  return toIcsDate(addDays(isoDate, 1));
}
