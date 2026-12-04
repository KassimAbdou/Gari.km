import { beforeEach, describe, expect, it } from 'vitest';
import { loadInquiries, loadReservations, STORAGE_KEYS } from './storage';

const memory = new Map<string, string>();

beforeEach(() => {
  memory.clear();
  (globalThis as { window?: unknown }).window = {
    localStorage: {
      getItem: (key: string) => (memory.has(key) ? memory.get(key)! : null),
      setItem: (key: string, value: string) => {
        memory.set(key, String(value));
      },
      removeItem: (key: string) => {
        memory.delete(key);
      },
    },
  };
});

const legacyReservation = {
  reference: 'CA-2025-LEGACY',
  vehicleId: 'toyota-yaris',
  vehicleName: 'Toyota Yaris',
  startDate: '2027-01-10',
  endDate: '2027-01-12',
  customerName: 'Ancien client',
};

describe('storage persistence', () => {
  it('migre les réservations de l’ancienne clé', () => {
    memory.set('comoros_auto_reservations_v1', JSON.stringify([legacyReservation]));

    const reservations = loadReservations();
    expect(reservations).toHaveLength(1);
    expect(reservations[0].reference).toBe('CA-2025-LEGACY');
  });

  it('ne ressuscite pas les anciennes réservations après suppression', () => {
    memory.set('comoros_auto_reservations_v1', JSON.stringify([legacyReservation]));
    memory.set(STORAGE_KEYS.reservations, JSON.stringify([]));

    expect(loadReservations()).toHaveLength(0);
  });

  it('ne ressuscite pas les anciens messages après suppression', () => {
    memory.set(
      'comoros_auto_inquiries_v1',
      JSON.stringify([
        {
          id: 'INQ-OLD',
          name: 'Ancien client',
          contact: '+2693324510',
          subject: 'Ancienne demande',
          message: 'Bonjour',
        },
      ])
    );
    memory.set(STORAGE_KEYS.inquiries, JSON.stringify([]));

    expect(loadInquiries()).toHaveLength(0);
  });
});
