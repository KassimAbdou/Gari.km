import { describe, expect, it } from 'vitest';
import { normalizeInquiry, normalizeReservation } from './storage';

describe('storage normalization', () => {
  it('normalise une réservation héritée incomplète', () => {
    const reservation = normalizeReservation({
      reference: 'CA-2025-ABC',
      vehicleId: 'toyota-yaris',
      vehicleName: 'Toyota Yaris',
      startDate: '2026-01-10',
      endDate: '2026-01-15',
    });

    expect(reservation).not.toBeNull();
    expect(reservation?.status).toBe('pending');
    expect(reservation?.days).toBe(1);
    expect(reservation?.customerName).toBe('');
    expect(reservation?.termsAccepted).toBe(true);
    expect(reservation?.createdAt).toBeTruthy();
  });

  it('préserve une réservation valide', () => {
    const reservation = normalizeReservation({
      reference: 'CA-2026-XYZ',
      vehicleId: 'toyota-hiace',
      vehicleName: 'Toyota Hiace',
      categoryLabel: 'Minibus',
      locationId: 'port',
      locationLabel: 'Port de Moroni',
      startDate: '2026-02-01',
      endDate: '2026-02-04',
      days: 3,
      withDriver: true,
      dailyVehiclePrice: 95,
      driverTotal: 75,
      deliveryFee: 0,
      totalEstimated: 360,
      deposit: 450,
      customerName: 'Ali',
      customerPhone: '+2693324510',
      customerEmail: 'ali@example.com',
      flightNumber: 'KQ 254',
      notes: 'Arrivée tardive',
      status: 'confirmed',
      termsAccepted: true,
      createdAt: '2026-01-01T00:00:00.000Z',
    });

    expect(reservation?.status).toBe('confirmed');
    expect(reservation?.withDriver).toBe(true);
    expect(reservation?.locationId).toBe('port');
    expect(reservation?.totalEstimated).toBe(360);
  });

  it('rejette les réservations sans dates valides', () => {
    expect(
      normalizeReservation({
        reference: 'CA-2026-BAD',
        vehicleId: 'toyota-yaris',
        vehicleName: 'Toyota Yaris',
        startDate: '2026-02-30',
        endDate: '2026-03-02',
      })
    ).toBeNull();
    expect(normalizeReservation(null)).toBeNull();
    expect(normalizeReservation('texte')).toBeNull();
  });

  it('normalise les demandes de contact', () => {
    const inquiry = normalizeInquiry({
      id: 'INQ-1',
      name: 'Salim',
      contact: '+2693324510',
      message: 'Bonjour',
    });
    expect(inquiry?.subject).toBe('Demande d’information');
    expect(inquiry?.createdAt).toBeTruthy();

    expect(normalizeInquiry({ id: 'INQ-2', name: 'X' })).toBeNull();
  });
});
