import { describe, expect, it } from 'vitest';
import {
  addDays,
  calculateRentalDays,
  defaultSearchDates,
  formatDateRange,
  isValidIsoDate,
  parseIsoDate,
  todayIso,
} from './dates';

describe('dates', () => {
  it('valide uniquement les dates ISO réelles', () => {
    expect(isValidIsoDate('2026-12-15')).toBe(true);
    expect(isValidIsoDate('2026-02-30')).toBe(false);
    expect(isValidIsoDate('15/12/2026')).toBe(false);
    expect(isValidIsoDate('')).toBe(false);
  });

  it('calcule un nombre de jours minimum de 1', () => {
    expect(calculateRentalDays('2026-12-15', '2026-12-20')).toBe(5);
    expect(calculateRentalDays('2026-12-15', '2026-12-15')).toBe(1);
    expect(calculateRentalDays('', '')).toBe(1);
  });

  it('ajoute des jours en UTC sans dérive', () => {
    expect(addDays('2026-12-30', 3)).toBe('2027-01-02');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
  });

  it('produit des dates de recherche cohérentes', () => {
    const { startDate, endDate } = defaultSearchDates();
    expect(isValidIsoDate(startDate)).toBe(true);
    expect(isValidIsoDate(endDate)).toBe(true);
    expect(startDate > todayIso()).toBe(true);
    expect(calculateRentalDays(startDate, endDate)).toBe(4);
  });

  it('formate une plage de dates lisible', () => {
    expect(formatDateRange('2026-12-15', '2026-12-20')).toContain('décembre');
    expect(formatDateRange('2026-12-30', '2027-01-03')).toContain('→');
    expect(formatDateRange('invalide', '2027-01-03')).toBe('Dates à confirmer');
  });

  it('parse les dates valides et ignore les autres', () => {
    expect(parseIsoDate('2026-12-15')?.getUTCFullYear()).toBe(2026);
    expect(parseIsoDate('2026-13-01')).toBeNull();
  });
});
