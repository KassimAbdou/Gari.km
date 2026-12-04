import { PICKUP_LOCATIONS, VEHICLES } from '../data/fleetData';
import { PickupLocation, PickupLocationId, Vehicle } from '../types';
import { TranslationKey } from './types';
import { translate } from './i18n';
import { Language } from './types';

/** Translatable fields of a vehicle (name/brand and numbers stay as-is). */
export interface VehicleI18n {
  summaryLine?: string;
  subLine?: string;
  description?: string;
  highlights?: string[];
  terrainSuitability?: string;
  imageAlt?: string;
}

export interface PickupI18n {
  label?: string;
  shortLabel?: string;
  details?: string;
}

const VEHICLE_TRANSLATIONS: Record<string, Partial<Record<Language, VehicleI18n>>> = {};

const PICKUP_TRANSLATIONS: Record<PickupLocationId, Partial<Record<Language, PickupI18n>>> = {
  hahaya: {
    en: {
      label: 'Hahaya Airport (AIMPSI)',
      shortLabel: 'Hahaya Airport',
      details: 'Welcome at arrivals with a named sign according to your flight.',
    },
    ar: {
      label: 'مطار هاهايا (AIMPSI)',
      shortLabel: 'مطار هاهايا',
      details: 'استقبال عند المغادرات/الوصول بلافتة باسمك حسب رحلتك.',
    },
    sw: {
      label: 'Uwanja wa ndege wa Hahaya (AIMPSI)',
      shortLabel: 'Uwanja wa ndege wa Hahaya',
      details: 'Kukaribishwa mlangoni wa kuwasili na ubao wa jina kulingana na ndege yako.',
    },
  },
  moroni: {
    en: {
      label: 'Moroni Centre Agency',
      shortLabel: 'Moroni Centre',
      details: 'Route de la Corniche, immediate key handover and vehicle check.',
    },
    ar: {
      label: 'وكالة وسط موروني',
      shortLabel: 'وسط موروني',
      details: 'شارع الكورنيش، تسليم فوري للمفاتيح وفحص المركبة.',
    },
    sw: {
      label: 'Wakala wa Kati Moroni',
      shortLabel: 'Kati ya Moroni',
      details: 'Route de la Corniche, kutoa funguo mara moja na ukaguzi wa gari.',
    },
  },
  port: {
    en: { label: 'Moroni Port', shortLabel: 'Moroni Port', details: 'Delivery coordinated with inter-island sea links.' },
    ar: { label: 'ميناء موروني', shortLabel: 'ميناء موروني', details: 'توصيل منسّق مع وصول الروابط البحرية بين الجزر.' },
    sw: { label: 'Bandari ya Moroni', shortLabel: 'Bandari ya Moroni', details: 'Uwasilishaji unaoorodheshwa na kuwasili kwa viungo vya bahari kati ya visiwa.' },
  },
  hotel: {
    en: {
      label: 'Hotel / home delivery',
      shortLabel: 'Hotel / Home',
      details: 'Direct drop-off at your hotel or residence in Moroni and Itsandra.',
    },
    ar: {
      label: 'توصيل للفندق / المنزل',
      shortLabel: 'الفندق / المنزل',
      details: 'توصيل مباشر إلى فندقك أو سكنك في موروني وإيتساندرا.',
    },
    sw: {
      label: 'Uwasilishaji hoteli / nyumbani',
      shortLabel: 'Hoteli / Nyumbani',
      details: 'Kutupwa moja kwa moja hotelini yako au makazini huko Moroni na Itsandra.',
    },
  },
};

/** Map a raw category label from data to its translation key. */
export function categoryKey(vehicle: Vehicle): TranslationKey {
  return `category.${vehicle.category}` as TranslationKey;
}

export function translateCategoryLabel(vehicle: Vehicle, lang: Language): string {
  return translate(lang, categoryKey(vehicle));
}

export function localizeVehicle(vehicle: Vehicle, lang: Language): Vehicle {
  if (lang === 'fr') {
    return {
      ...vehicle,
      categoryLabel: translate('fr', categoryKey(vehicle)),
      fuel: vehicle.fuel ? fuelLabel(vehicle.fuel, 'fr') : undefined,
    };
  }
  const extra = VEHICLE_TRANSLATIONS[vehicle.id]?.[lang] ?? {};
  return {
    ...vehicle,
    categoryLabel: translate(lang, categoryKey(vehicle)),
    summaryLine: extra.summaryLine ?? vehicle.summaryLine,
    subLine: extra.subLine ?? vehicle.subLine,
    description: extra.description ?? vehicle.description,
    highlights: extra.highlights ?? vehicle.highlights,
    terrainSuitability: extra.terrainSuitability ?? vehicle.terrainSuitability,
    imageAlt: extra.imageAlt ?? vehicle.imageAlt,
    fuel: vehicle.fuel ? fuelLabel(vehicle.fuel, lang) : undefined,
  };
}

export function localizePickup(location: PickupLocation, lang: Language): PickupLocation {
  if (lang === 'fr') return location;
  const extra = PICKUP_TRANSLATIONS[location.id]?.[lang] ?? {};
  return {
    ...location,
    label: extra.label ?? location.label,
    shortLabel: extra.shortLabel ?? location.shortLabel,
    details: extra.details ?? location.details,
  };
}

export function localizedPickups(lang: Language): PickupLocation[] {
  return PICKUP_LOCATIONS.map((location) => localizePickup(location, lang));
}

export function localizedVehicles(lang: Language): Vehicle[] {
  return VEHICLES.map((vehicle) => localizeVehicle(vehicle, lang));
}

export function transmissionLabel(value: NonNullable<Vehicle['transmission']>, lang: Language): string {
  return translate(lang, value === 'Automatique' ? 'common.automatic' : 'common.manual');
}

export function fuelLabel(value: string | undefined, lang: Language): string {
  if (value === 'Diesel') return translate(lang, 'common.diesel');
  if (value === 'Essence') return translate(lang, 'common.petrol');
  return value ?? '';
}
