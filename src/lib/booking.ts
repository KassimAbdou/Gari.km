import { siteConfig } from '../config/site';
import { PICKUP_LOCATIONS, VEHICLES } from '../data/fleetData';
import { localizePickup, translateCategoryLabel } from '../i18n/fleet';
import { translatePlural, TFunction } from '../i18n';
import type { Language } from '../i18n';
import { Reservation } from '../types';
import { formatDateLong, formatDateShort, nextIcsDate, toIcsDate } from './dates';
import { formatEur, formatKmf } from './pricing';

export interface BookingContext {
  t: TFunction;
  lang: Language;
  intlLocale: string;
}

/** Localized pickup label for a saved reservation (falls back to snapshot). */
export function reservationLocationLabel(reservation: Reservation, ctx: BookingContext): string {
  const location = PICKUP_LOCATIONS.find((item) => item.id === reservation.locationId);
  if (location) return localizePickup(location, ctx.lang).label;
  return reservation.locationLabel;
}

/** Localized category label for a saved reservation (falls back to snapshot). */
export function reservationCategoryLabel(reservation: Reservation, ctx: BookingContext): string {
  const vehicle = VEHICLES.find((item) => item.id === reservation.vehicleId);
  if (vehicle) return translateCategoryLabel(vehicle, ctx.lang);
  return reservation.categoryLabel;
}

function shortDate(iso: string, ctx: BookingContext): string {
  return formatDateShort(iso, ctx.intlLocale, { day: 'numeric', month: 'short' });
}

function dayCount(reservation: Reservation, ctx: BookingContext): string {
  return translatePlural(ctx.lang, 'common.dayCount', reservation.days);
}

export function buildWhatsAppSummary(reservation: Reservation, ctx: BookingContext): string {
  const { t } = ctx;
  const flight = reservation.flightNumber
    ? t('booking.flightSuffix', { flight: reservation.flightNumber })
    : '';
  return [
    t('booking.whatsappIntro', { name: siteConfig.name, reference: reservation.reference }),
    '',
    t('booking.vehicle', {
      vehicle: reservation.vehicleName,
      category: reservationCategoryLabel(reservation, ctx),
    }),
    t('booking.period', {
      start: shortDate(reservation.startDate, ctx),
      end: shortDate(reservation.endDate, ctx),
      days: dayCount(reservation, ctx),
    }),
    t('booking.pickup', { location: reservationLocationLabel(reservation, ctx), flight }),
    t('booking.driver', { value: reservation.withDriver ? t('common.yes') : t('common.no') }),
    t('booking.total', {
      total: formatEur(reservation.totalEstimated),
      kmf: formatKmf(reservation.totalEstimated),
    }),
    ...(reservation.deposit > 0 ? [t('booking.deposit', { amount: formatEur(reservation.deposit) })] : []),
    t('booking.client', { name: reservation.customerName, phone: reservation.customerPhone }),
    reservation.notes ? t('booking.notes', { notes: reservation.notes }) : '',
  ]
    .filter(Boolean)
    .join('\n');
}

export function buildFollowUpMessage(reservation: Reservation, ctx: BookingContext): string {
  return ctx.t('booking.followUp', {
    name: siteConfig.name,
    reference: reservation.reference,
    vehicle: reservation.vehicleName,
    start: shortDate(reservation.startDate, ctx),
    end: shortDate(reservation.endDate, ctx),
  });
}

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${siteConfig.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

function escapeIcsText(value: string): string {
  return value
    .replaceAll('\\', '\\\\')
    .replaceAll(';', '\\;')
    .replaceAll(',', '\\,')
    .replaceAll('\n', '\\n');
}

export function buildReservationIcs(reservation: Reservation, ctx: BookingContext): string {
  const { t } = ctx;
  const now = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
  const locationLabel = reservationLocationLabel(reservation, ctx);
  const description = [
    t('booking.icsDescriptionTitle', { reference: reservation.reference }),
    t('booking.icsVehicle', { vehicle: reservation.vehicleName }),
    t('booking.icsPickup', { location: locationLabel }),
    t('booking.icsDeposit', { amount: formatEur(reservation.deposit) }),
    t('booking.icsPhone', { phone: siteConfig.phoneDisplay }),
  ].join('\n');

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    `PRODID:-//Gari.km//Reservation//${ctx.lang.toUpperCase()}`,
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${reservation.reference.toLowerCase()}@gari.km`,
    `DTSTAMP:${now}`,
    `DTSTART;VALUE=DATE:${toIcsDate(reservation.startDate)}`,
    `DTEND;VALUE=DATE:${nextIcsDate(reservation.endDate)}`,
    `SUMMARY:${escapeIcsText(t('booking.icsSummary', { vehicle: reservation.vehicleName }))}`,
    `LOCATION:${escapeIcsText(locationLabel)}`,
    `DESCRIPTION:${escapeIcsText(description)}`,
    'STATUS:TENTATIVE',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}

export function downloadTextFile(filename: string, content: string, mimeType = 'text/plain'): void {
  const blob = new Blob([content], { type: `${mimeType};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadReservationIcs(reservation: Reservation, ctx: BookingContext): void {
  downloadTextFile(
    `gari-km-${reservation.reference}.ics`,
    buildReservationIcs(reservation, ctx),
    'text/calendar'
  );
}

export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall back to the legacy path below.
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const copied = document.execCommand('copy');
    textarea.remove();
    return copied;
  } catch {
    return false;
  }
}

export function buildReservationSummaryText(reservation: Reservation, ctx: BookingContext): string {
  const { t } = ctx;
  return [
    t('booking.summaryReference', { reference: reservation.reference }),
    t('booking.summaryVehicle', { vehicle: reservation.vehicleName }),
    t('booking.summaryDates', {
      start: formatDateLong(reservation.startDate, ctx.intlLocale),
      end: formatDateLong(reservation.endDate, ctx.intlLocale),
    }),
    t('booking.summaryPickup', { location: reservationLocationLabel(reservation, ctx) }),
    t('booking.summaryTotal', {
      total: formatEur(reservation.totalEstimated),
      kmf: formatKmf(reservation.totalEstimated),
    }),
    t('booking.summaryDeposit', { amount: formatEur(reservation.deposit) }),
    t('booking.summaryContact', { phone: siteConfig.phoneDisplay }),
  ].join('\n');
}
