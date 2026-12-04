import { Reservation } from '../types';

export function rangesOverlap(
  startA: string,
  endA: string,
  startB: string,
  endB: string
): boolean {
  return startA < endB && endA > startB;
}

export function isVehicleAvailable(
  vehicleId: string,
  startDate: string,
  endDate: string,
  reservations: Reservation[],
  excludeReference?: string
): boolean {
  if (!startDate || !endDate || endDate <= startDate) return false;

  return !reservations.some(
    (reservation) =>
      reservation.vehicleId === vehicleId &&
      reservation.status !== 'cancelled' &&
      reservation.reference !== excludeReference &&
      rangesOverlap(startDate, endDate, reservation.startDate, reservation.endDate)
  );
}

export function findConflictingReservation(
  vehicleId: string,
  startDate: string,
  endDate: string,
  reservations: Reservation[]
): Reservation | undefined {
  return reservations.find(
    (reservation) =>
      reservation.vehicleId === vehicleId &&
      reservation.status !== 'cancelled' &&
      rangesOverlap(startDate, endDate, reservation.startDate, reservation.endDate)
  );
}

export function createReservationReference(now: Date = new Date()): string {
  const year = now.getFullYear();
  const random = globalThis.crypto?.getRandomValues
    ? Array.from(globalThis.crypto.getRandomValues(new Uint8Array(3)))
        .map((value) => value.toString(36).padStart(2, '0'))
        .join('')
        .slice(0, 5)
        .toUpperCase()
    : Math.random().toString(36).slice(2, 7).toUpperCase();
  return `CA-${year}-${random}`;
}
