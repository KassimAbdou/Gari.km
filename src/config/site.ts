const env = import.meta.env;

function envString(value: string | undefined, fallback: string): string {
  const trimmed = value?.trim();
  return trimmed ? trimmed : fallback;
}

const phoneDisplay = envString(env.VITE_AGENCY_PHONE_DISPLAY, '+269 488 78 99');
const whatsappDigits = envString(env.VITE_AGENCY_WHATSAPP, '2694887899').replace(/\D/g, '');
const whatsappNumber = whatsappDigits || '2694887899';

export const siteConfig = {
  name: 'Gari.km',
  legalName: 'Gari.km',
  tagline: 'Location et vente de voitures à Moroni, Grande Comore',
  description:
    'Agence locale de location et de vente de voitures aux Comores : citadines, compactes, SUV, pick-up, camions, motos et scooters. Livraison à domicile ou à l’aéroport. À partir de 50 € / jour.',
  phoneDisplay,
  phoneE164: phoneDisplay.replace(/[^\d+]/g, ''),
  whatsappNumber,
  email: envString(env.VITE_AGENCY_EMAIL, ''),
  address: envString(env.VITE_AGENCY_ADDRESS, '9746+7J Moroni, Comoros'),
  hours: envString(env.VITE_AGENCY_HOURS, 'Ouvert 24h/24'),
  coordinates: {
    latitude: -11.7042,
    longitude: 43.2551,
  },
  mapUrl:
    envString(env.VITE_AGENCY_MAP_URL, '') ||
    'https://www.google.com/maps/search/?api=1&query=9746%2B7J+Moroni+Comoros',
  social: {
    facebook: envString(env.VITE_AGENCY_FACEBOOK, ''),
    instagram: envString(env.VITE_AGENCY_INSTAGRAM, ''),
  },
  siteUrl: envString(env.VITE_SITE_URL, 'https://gari.km').replace(/\/+$/, ''),
} as const;

export const whatsappLink = (message: string) =>
  `https://wa.me/${siteConfig.whatsappNumber}?text=${encodeURIComponent(message)}`;

export const defaultWhatsappMessage =
  'Bonjour Gari.km, je souhaite obtenir des informations pour louer un véhicule aux Comores.';
