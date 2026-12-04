import { describe, expect, it } from 'vitest';
import { Vehicle } from '../types';
import { buildRentalQuote, getEffectiveDailyRate } from './pricing';

const base: Vehicle = {
  id: 'suv',
  name: 'SUV',
  category: 'suv',
  categoryLabel: 'SUV',
  pricePerDay: 75,
  weeklyRatePerDay: 68,
  deposit: 400,
  driverOptionAvailable: true,
  driverPricePerDay: 25,
  summaryLine: 'SUV',
  subLine: '',
  popular: true,
  available: true,
  imageAlt: 'SUV',
  description: '',
  highlights: [],
  terrainSuitability: '',
};

const prado: Vehicle = { ...base };
const hiace: Vehicle = { ...base, id: 'camion', name: 'Camion', category: 'camion', driverRequired: true, deposit: 450, driverPricePerDay: 25, pricePerDay: 95, weeklyRatePerDay: 85 };

describe('pricing', () => {
  it('applique le tarif journalier standard sous 7 jours', () => {
    const quote = buildRentalQuote(prado, '2026-12-15', '2026-12-20');
    expect(quote.days).toBe(5);
    expect(quote.effectiveDaily).toBe(75);
    expect(quote.vehicleTotal).toBe(375);
    expect(quote.total).toBe(375);
    expect(quote.weeklyRateApplied).toBe(false);
    expect(quote.deposit).toBe(400);
  });

  it('applique automatiquement le tarif semaine dès 7 jours', () => {
    expect(getEffectiveDailyRate(prado, 7)).toBe(68);
    const quote = buildRentalQuote(prado, '2026-12-15', '2026-12-22');
    expect(quote.days).toBe(7);
    expect(quote.vehicleTotal).toBe(476);
    expect(quote.weeklyRateApplied).toBe(true);
  });

  it('ajoute le chauffeur obligatoire', () => {
    const quote = buildRentalQuote(hiace, '2026-12-15', '2026-12-17', {
      withDriver: false,
    });
    expect(hiace.driverRequired).toBe(true);
    expect(quote.driverTotal).toBe(hiace.driverPricePerDay * quote.days);
    expect(quote.total).toBe(quote.vehicleTotal + quote.driverTotal);
  });

  it('ajoute le chauffeur en option sans frais de livraison', () => {
    const quote = buildRentalQuote(prado, '2026-12-15', '2026-12-18', {
      withDriver: true,
      locationId: 'hotel',
    });
    expect(quote.days).toBe(3);
    expect(quote.driverTotal).toBe(25 * 3);
    expect(quote.deliveryFee).toBe(0);
    expect(quote.total).toBe(75 * 3 + 75);
  });

  it('ne facture pas de livraison pour Hahaya', () => {
    const quote = buildRentalQuote(prado, '2026-12-15', '2026-12-17', {
      locationId: 'hahaya',
    });
    expect(quote.deliveryFee).toBe(0);
  });
});
