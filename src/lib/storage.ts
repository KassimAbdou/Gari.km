import { SearchCriteria, ContactInquiry, Reservation, ReservationStatus } from '../types';
import { defaultSearchDates, isValidIsoDate, todayIso } from './dates';

export const STORAGE_KEYS = {
  reservations: 'comoros-auto:v2:reservations',
  inquiries: 'comoros-auto:v2:inquiries',
  search: 'comoros-auto:v2:search',
} as const;

const LEGACY_KEYS = {
  reservations: 'comoros_auto_reservations_v1',
  inquiries: 'comoros_auto_inquiries_v1',
} as const;

const VALID_STATUSES: ReservationStatus[] = ['pending', 'confirmed', 'cancelled'];

function canUseStorage(): boolean {
  return typeof window !== 'undefined' && Boolean(window.localStorage);
}

function hasStoredKey(key: string): boolean {
  if (!canUseStorage()) return false;
  try {
    return window.localStorage.getItem(key) !== null;
  } catch {
    return false;
  }
}

export function readStored<T>(key: string, fallback: T): T {
  if (!canUseStorage()) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeStored<T>(key: string, value: T): void {
  if (!canUseStorage()) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage can be full or disabled (private mode). The app keeps working in memory.
  }
}

export function normalizeReservation(input: unknown): Reservation | null {
  if (!input || typeof input !== 'object') return null;
  const value = input as Record<string, unknown>;

  if (
    typeof value.reference !== 'string' ||
    typeof value.vehicleId !== 'string' ||
    typeof value.vehicleName !== 'string' ||
    !isValidIsoDate(typeof value.startDate === 'string' ? value.startDate : '') ||
    !isValidIsoDate(typeof value.endDate === 'string' ? value.endDate : '')
  ) {
    return null;
  }

  const status = VALID_STATUSES.includes(value.status as ReservationStatus)
    ? (value.status as ReservationStatus)
    : 'pending';

  return {
    reference: value.reference,
    vehicleId: value.vehicleId,
    vehicleName: value.vehicleName,
    categoryLabel: typeof value.categoryLabel === 'string' ? value.categoryLabel : 'Véhicule',
    locationId:
      typeof value.locationId === 'string'
        ? (value.locationId as Reservation['locationId'])
        : 'hahaya',
    locationLabel:
      typeof value.locationLabel === 'string' ? value.locationLabel : 'Aéroport de Hahaya',
    startDate: value.startDate as string,
    endDate: value.endDate as string,
    days: typeof value.days === 'number' ? value.days : 1,
    withDriver: Boolean(value.withDriver),
    dailyVehiclePrice:
      typeof value.dailyVehiclePrice === 'number' ? value.dailyVehiclePrice : 0,
    driverTotal: typeof value.driverTotal === 'number' ? value.driverTotal : 0,
    deliveryFee: typeof value.deliveryFee === 'number' ? value.deliveryFee : 0,
    totalEstimated: typeof value.totalEstimated === 'number' ? value.totalEstimated : 0,
    deposit: typeof value.deposit === 'number' ? value.deposit : 0,
    customerName: typeof value.customerName === 'string' ? value.customerName : '',
    customerPhone: typeof value.customerPhone === 'string' ? value.customerPhone : '',
    customerEmail: typeof value.customerEmail === 'string' ? value.customerEmail : '',
    flightNumber: typeof value.flightNumber === 'string' ? value.flightNumber : '',
    notes: typeof value.notes === 'string' ? value.notes : '',
    status,
    termsAccepted: value.termsAccepted !== false,
    createdAt:
      typeof value.createdAt === 'string' ? value.createdAt : new Date().toISOString(),
  };
}

export function normalizeInquiry(input: unknown): ContactInquiry | null {
  if (!input || typeof input !== 'object') return null;
  const value = input as Record<string, unknown>;
  if (
    typeof value.id !== 'string' ||
    typeof value.name !== 'string' ||
    typeof value.contact !== 'string' ||
    typeof value.message !== 'string'
  ) {
    return null;
  }

  return {
    id: value.id,
    name: value.name,
    contact: value.contact,
    subject: typeof value.subject === 'string' ? value.subject : 'Demande d’information',
    message: value.message,
    createdAt:
      typeof value.createdAt === 'string' ? value.createdAt : new Date().toISOString(),
  };
}

export function loadReservations(): Reservation[] {
  const storedRaw = readStored<unknown>(STORAGE_KEYS.reservations, []);
  const legacyRaw = readStored<unknown>(LEGACY_KEYS.reservations, []);
  const stored = Array.isArray(storedRaw) ? storedRaw : [];
  const legacy = Array.isArray(legacyRaw) ? legacyRaw : [];
  // Une clé v2 présente (même vide) est prioritaire : elle reflète les suppressions
  // de l’utilisateur et ne doit pas ressusciter les anciennes données v1.
  const source = hasStoredKey(STORAGE_KEYS.reservations) ? stored : legacy;
  const seen = new Set<string>();
  const normalized: Reservation[] = [];

  for (const item of source) {
    const reservation = normalizeReservation(item);
    if (reservation && !seen.has(reservation.reference)) {
      seen.add(reservation.reference);
      normalized.push(reservation);
    }
  }

  return normalized.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function loadInquiries(): ContactInquiry[] {
  const storedRaw = readStored<unknown>(STORAGE_KEYS.inquiries, []);
  const legacyRaw = readStored<unknown>(LEGACY_KEYS.inquiries, []);
  const stored = Array.isArray(storedRaw) ? storedRaw : [];
  const legacy = Array.isArray(legacyRaw) ? legacyRaw : [];
  const source = hasStoredKey(STORAGE_KEYS.inquiries) ? stored : legacy;

  return source
    .map(normalizeInquiry)
    .filter((item): item is ContactInquiry => Boolean(item))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function loadSearchCriteria(): SearchCriteria {
  const defaults = defaultSearchDates();
  const fallback: SearchCriteria = {
    category: 'all',
    location: 'hahaya',
    ...defaults,
  };

  const raw = readStored<unknown>(STORAGE_KEYS.search, {});
  const stored =
    raw && typeof raw === 'object' && !Array.isArray(raw)
      ? (raw as Partial<SearchCriteria>)
      : {};
  const category = ['all', 'citadine', 'compacte', 'suv', 'pickup', 'camion', 'moto', 'scooter'].includes(
    String(stored.category)
  )
    ? (stored.category as SearchCriteria['category'])
    : fallback.category;
  const location = ['hahaya', 'moroni', 'port', 'hotel'].includes(String(stored.location))
    ? (stored.location as SearchCriteria['location'])
    : fallback.location;
  const today = todayIso();
  const startDate =
    typeof stored.startDate === 'string' &&
    isValidIsoDate(stored.startDate) &&
    stored.startDate >= today
      ? stored.startDate
      : fallback.startDate;
  const endDate =
    typeof stored.endDate === 'string' &&
    isValidIsoDate(stored.endDate) &&
    stored.endDate > startDate
      ? stored.endDate
      : fallback.endDate;

  return { category, location, startDate, endDate };
}
