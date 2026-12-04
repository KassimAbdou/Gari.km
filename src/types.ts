export type VehicleCategory =
  | 'citadine'
  | 'compacte'
  | 'suv'
  | 'pickup'
  | 'camion'
  | 'bus'
  | 'moto'
  | 'scooter';

export type PickupLocationId = 'hahaya' | 'moroni' | 'port' | 'hotel';

export type ReservationStatus = 'pending' | 'confirmed' | 'cancelled';

export interface Vehicle {
  id: string;
  name: string;
  category: VehicleCategory;
  categoryLabel: string;
  pricePerDay: number;
  weeklyRatePerDay: number;
  deposit: number;
  /** Véhicule proposé à la vente (en plus ou à la place de la location). */
  forSale?: boolean;
  /** Prix de vente en euros (si `forSale`). */
  priceSale?: number;
  fuel?: string;
  seats?: number | string;
  transmission?: 'Manuelle' | 'Automatique';
  airConditioned?: boolean;
  driverOptionAvailable: boolean;
  driverRequired?: boolean;
  driverPricePerDay: number;
  summaryLine: string;
  subLine: string;
  popular: boolean;
  available: boolean;
  imageUrl?: string;
  imageAlt: string;
  illustrationType?: 'jimny' | 'hilux' | 'clio' | 'scooter' | 'moto';
  description: string;
  highlights: string[];
  terrainSuitability: string;
}

export interface PickupLocation {
  id: PickupLocationId;
  label: string;
  shortLabel: string;
  details: string;
  deliveryFee: number;
}

export interface SearchCriteria {
  category: VehicleCategory | 'all';
  location: PickupLocationId;
  startDate: string;
  endDate: string;
}

export interface Reservation {
  reference: string;
  vehicleId: string;
  vehicleName: string;
  categoryLabel: string;
  locationId: PickupLocationId;
  locationLabel: string;
  startDate: string;
  endDate: string;
  days: number;
  withDriver: boolean;
  dailyVehiclePrice: number;
  driverTotal: number;
  deliveryFee: number;
  totalEstimated: number;
  deposit: number;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  flightNumber: string;
  notes: string;
  status: ReservationStatus;
  termsAccepted: boolean;
  createdAt: string;
}

export interface ContactInquiry {
  id: string;
  name: string;
  contact: string;
  subject: string;
  message: string;
  createdAt: string;
}

export interface BookingDraft {
  vehicle: Vehicle;
  withDriver: boolean;
  locationId: PickupLocationId;
  startDate: string;
  endDate: string;
}

export interface RentalQuote {
  days: number;
  effectiveDaily: number;
  vehicleTotal: number;
  driverTotal: number;
  deliveryFee: number;
  total: number;
  deposit: number;
  weeklyRateApplied: boolean;
}

export interface ImageCredit {
  slug: string;
  file: string;
  artist: string;
  license: string;
  licenseUrl?: string;
  source: string;
}
