import { describe, expect, it } from 'vitest';
import { parseHash, routeToHash, routeToPath, ROUTE_LABELS } from './router';

describe('router', () => {
  it('résout la page d’accueil', () => {
    expect(parseHash('')).toEqual({ name: 'home' });
    expect(parseHash('#/')).toEqual({ name: 'home' });
  });

  it('résout les pages principales', () => {
    expect(parseHash('#/flotte')).toEqual({ name: 'fleet' });
    expect(parseHash('#/services')).toEqual({ name: 'services' });
    expect(parseHash('#/a-propos')).toEqual({ name: 'about' });
    expect(parseHash('#/contact')).toEqual({ name: 'contact' });
    expect(parseHash('#/reservations')).toEqual({ name: 'bookings' });
    expect(parseHash('#/mentions-legales')).toEqual({ name: 'legal' });
  });

  it('résout une fiche véhicule', () => {
    expect(parseHash('#/vehicule/land-cruiser-prado')).toEqual({
      name: 'vehicle',
      vehicleId: 'land-cruiser-prado',
    });
  });

  it('conserve les paramètres de requête', () => {
    expect(parseHash('#/flotte?cat=4x4')).toEqual({
      name: 'fleet',
      query: { cat: '4x4' },
    });
  });

  it('renvoie 404 pour une route inconnue', () => {
    expect(parseHash('#/inconnue')).toEqual({ name: 'notFound' });
  });

  it('reconstruit les URL', () => {
    expect(routeToHash({ name: 'fleet' })).toBe('#/flotte');
    expect(routeToHash({ name: 'vehicle', vehicleId: 'toyota-yaris' })).toBe(
      '#/vehicule/toyota-yaris'
    );
    expect(routeToPath({ name: 'contact' })).toBe('/contact');
  });

  it('fournit un libellé pour chaque route', () => {
    expect(ROUTE_LABELS.home).toBe('Accueil');
    expect(ROUTE_LABELS.notFound).toBe('Page introuvable');
  });
});
