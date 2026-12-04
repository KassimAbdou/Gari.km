import { PICKUP_LOCATIONS } from '../data/fleetData';
import { PickupLocationId, RentalQuote, Vehicle } from '../types';
import { calculateRentalDays } from './dates';

/** Taux de conversion fixe du franc comorien (KMF) arrimé à l'euro. */
export const EUR_TO_KMF = 491.9678;

export function getEffectiveDailyRate(vehicle: Vehicle, days: number): number {
  return days >= 7 ? vehicle.weeklyRatePerDay : vehicle.pricePerDay;
}

export function buildRentalQuote(
  vehicle: Vehicle,
  startDate: string,
  endDate: string,
  options: { withDriver?: boolean; locationId?: PickupLocationId } = {}
): RentalQuote {
  const days = calculateRentalDays(startDate, endDate);
  const effectiveDaily = getEffectiveDailyRate(vehicle, days);
  const location = PICKUP_LOCATIONS.find((item) => item.id === options.locationId);
  const driverActive = Boolean(
    vehicle.driverRequired || (vehicle.driverOptionAvailable && options.withDriver)
  );

  const vehicleTotal = effectiveDaily * days;
  const driverTotal = driverActive ? vehicle.driverPricePerDay * days : 0;
  const deliveryFee = location?.deliveryFee ?? 0;

  return {
    days,
    effectiveDaily,
    vehicleTotal,
    driverTotal,
    deliveryFee,
    total: vehicleTotal + driverTotal + deliveryFee,
    deposit: vehicle.deposit,
    weeklyRateApplied: days >= 7,
  };
}

const eurFormatter = new Intl.NumberFormat('fr-FR', {
  style: 'currency',
  currency: 'EUR',
  maximumFractionDigits: 0,
});

const kmfFormatter = new Intl.NumberFormat('fr-FR', {
  maximumFractionDigits: 0,
});

export function formatEur(amount: number): string {
  return eurFormatter.format(amount);
}

/** Prix de vente (euros), même formatage que la location. */
export function formatSale(amount: number): string {
  return eurFormatter.format(amount);
}

export function formatKmf(amountEur: number): string {
  return `${kmfFormatter.format(Math.round(amountEur * EUR_TO_KMF))} KMF`;
}

export function formatPriceWithKmf(amountEur: number): string {
  return `${formatEur(amountEur)} · ≈ ${formatKmf(amountEur)}`;
}
