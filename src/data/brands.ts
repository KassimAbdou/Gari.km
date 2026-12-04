/**
 * Marques proposées par Gari.km (verbatim) + logos réels (Wikimedia Commons).
 * Logos conservés sous `public/images/brands/`. Usage indicatif (« marques telles que… »),
 * sans impliquer d'affiliation ni de validation de la marque.
 */
export interface Brand {
  name: string;
  logo: string;
}

export const VEHICLE_BRANDS: Brand[] = [
  { name: 'Toyota', logo: '/images/brands/toyota.svg' },
  { name: 'Mercedes', logo: '/images/brands/mercedes.svg' },
  { name: 'BMW', logo: '/images/brands/bmw.svg' },
  { name: 'Kia', logo: '/images/brands/kia.svg' },
  { name: 'Peugeot', logo: '/images/brands/peugeot.svg' },
  { name: 'Renault', logo: '/images/brands/renault.svg' },
  { name: 'Suzuki', logo: '/images/brands/suzuki.svg' },
  { name: 'Cupra', logo: '/images/brands/cupra.svg' },
  { name: 'Hyundai', logo: '/images/brands/hyundai.svg' },
  { name: 'Citroën', logo: '/images/brands/citroen.svg' },
  { name: 'Opel', logo: '/images/brands/opel.svg' },
  { name: 'Dacia Duster', logo: '/images/brands/dacia.svg' },
  { name: 'Yamaha', logo: '/images/brands/yamaha.svg' },
  { name: 'Ducati', logo: '/images/brands/ducati.svg' },
];
