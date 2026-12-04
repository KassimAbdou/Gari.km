import { describe, expect, it } from 'vitest';
import { Reservation } from '../types';
import {
  createReservationReference,
  findConflictingReservation,
  isVehicleAvailable,
  rangesOverlap,
} from './availability';

function makeReservation(overrides: Partial<Reservation> = {}): Reservation {
  return {
    reference: 'CA-2026-TEST1',
    vehicleId: 'land-cruiser-prado',
    vehicleName: 'Land Cruiser Prado',
    categoryLabel: '4x4',
    locationId: 'hahaya',
    locationLabel: 'Aéroport de Hahaya',
    startDate: '2026-12-18',
    endDate: '2026-12-22',
    days: 4,
    withDriver: false,
    dailyVehiclePrice: 75,
    driverTotal: 0,
    deliveryFee: 0,
    totalEstimated: 300,
    deposit: 400,
    customerName: 'Test',
    customerPhone: '+2690000000',
    customerEmail: '',
    flightNumber: '',
    notes: '',
    status: 'pending',
    termsAccepted: true,
    createdAt: '2026-12-01T10:00:00.000Z',
    ...overrides,
  };
}

describe('availability', () => {
  it('détecte le chevauchement de plages', () => {
    expect(rangesOverlap('2026-12-15', '2026-12-20', '2026-12-18', '2026-12-22')).toBe(true);
    expect(rangesOverlap('2026-12-15', '2026-12-18', '2026-12-18', '2026-12-22')).toBe(false);
    expect(rangesOverlap('2026-12-22', '2026-12-25', '2026-12-18', '2026-12-22')).toBe(false);
  });

  it('bloque un véhicule déjà réservé sur les mêmes dates', () => {
    const reservation = makeReservation();
    expect(
      isVehicleAvailable('land-cruiser-prado', '2026-12-19', '2026-12-21', [reservation])
    ).toBe(false);
    expect(
      isVehicleAvailable('toyota-yaris', '2026-12-19', '2026-12-21', [reservation])
    ).toBe(true);
  });

  it('ignore les réservations annulées', () => {
    const reservation = makeReservation({ status: 'cancelled' });
    expect(
      isVehicleAvailable('land-cruiser-prado', '2026-12-19', '2026-12-21', [reservation])
    ).toBe(true);
  });

  it('peut exclure une référence (modification)', () => {
    const reservation = makeReservation();
    expect(
      isVehicleAvailable('land-cruiser-prado', '2026-12-19', '2026-12-21', [reservation], reservation.reference)
    ).toBe(true);
  });

  it('refuse les plages invalides', () => {
    expect(isVehicleAvailable('land-cruiser-prado', '2026-12-22', '2026-12-20', [])).toBe(false);
  });

  it('retourne le conflit correspondant', () => {
    const reservation = makeReservation();
    expect(
      findConflictingReservation('land-cruiser-prado', '2026-12-19', '2026-12-21', [reservation])
        ?.reference
    ).toBe('CA-2026-TEST1');
    expect(
      findConflictingReservation('land-cruiser-prado', '2026-12-23', '2026-12-25', [reservation])
    ).toBeUndefined();
  });

  it('génère une référence au format attendu', () => {
    expect(createReservationReference(new Date('2026-05-01'))).toMatch(/^CA-2026-[A-Z0-9]{5}$/);
  });
});
