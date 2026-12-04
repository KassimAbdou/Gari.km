import { useEffect, useState } from 'react';

export type RouteName =
  | 'home'
  | 'fleet'
  | 'sale'
  | 'services'
  | 'about'
  | 'contact'
  | 'bookings'
  | 'vehicle'
  | 'legal'
  | 'notFound';

export interface AppRoute {
  name: RouteName;
  vehicleId?: string;
  query?: Record<string, string>;
}

const PATH_BY_NAME: Record<Exclude<RouteName, 'vehicle' | 'notFound'>, string> = {
  home: '/',
  fleet: '/flotte',
  sale: '/vente',
  services: '/services',
  about: '/a-propos',
  contact: '/contact',
  bookings: '/reservations',
  legal: '/mentions-legales',
};

export const ROUTE_LABELS: Record<RouteName, string> = {
  home: 'Accueil',
  fleet: 'Flotte',
  sale: 'Vente',
  services: 'Services',
  about: 'À propos',
  contact: 'Contact',
  bookings: 'Mes réservations',
  vehicle: 'Fiche véhicule',
  legal: 'Informations légales',
  notFound: 'Page introuvable',
};

export function parseHash(hash: string): AppRoute {
  const raw = hash.replace(/^#/, '');
  const [pathPart, queryPart = ''] = raw.split('?');
  const clean = pathPart.replace(/\/+$/, '') || '/';
  const query = Object.fromEntries(new URLSearchParams(queryPart));

  const withQuery = (route: AppRoute): AppRoute =>
    Object.keys(query).length > 0 ? { ...route, query } : route;

  if (clean === '/' || clean === '') return withQuery({ name: 'home' });

  const vehicleMatch = clean.match(/^\/vehicule\/([a-z0-9-]+)$/i);
  if (vehicleMatch) return withQuery({ name: 'vehicle', vehicleId: vehicleMatch[1] });

  const entry = (Object.entries(PATH_BY_NAME) as [RouteName, string][]).find(
    ([, path]) => path === clean
  );
  return withQuery(entry ? { name: entry[0] } : { name: 'notFound' });
}

export function routeToHash(route: AppRoute): string {
  if (route.name === 'vehicle' && route.vehicleId) {
    return `#/vehicule/${route.vehicleId}`;
  }
  const path = (PATH_BY_NAME as Record<string, string>)[route.name] ?? '/';
  return `#${path}`;
}

export function routeToPath(route: AppRoute): string {
  return routeToHash(route).replace(/^#/, '');
}

export function navigate(route: AppRoute, options: { replace?: boolean } = {}): void {
  const target = routeToHash(route);
  if (window.location.hash === target) {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }
  if (options.replace) {
    window.history.replaceState(null, '', target);
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    return;
  }
  window.location.hash = target;
}

export function useHashRoute(): AppRoute {
  const [route, setRoute] = useState<AppRoute>(() => parseHash(window.location.hash));

  useEffect(() => {
    const handleHashChange = () => setRoute(parseHash(window.location.hash));
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  return route;
}
