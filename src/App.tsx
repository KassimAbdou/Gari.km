import { useCallback, useEffect, useMemo, useState } from 'react';
import { AboutView } from './components/AboutView';
import { BookingsView } from './components/BookingsView';
import { ContactView } from './components/ContactView';
import { FleetView } from './components/FleetView';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HomeView } from './components/HomeView';
import { LegalView } from './components/LegalView';
import { NotFoundView } from './components/NotFoundView';
import { ReservationModal } from './components/ReservationModal';
import { ServicesView } from './components/ServicesView';
import { VehicleDetailView } from './components/VehicleDetailView';
import { ToastProvider } from './components/ui/ToastProvider';
import { siteConfig } from './config/site';
import { useI18n } from './i18n';
import { localizeVehicle } from './i18n/fleet';
import { VEHICLES } from './data/fleetData';
import { usePageMeta } from './lib/meta';
import { navigate, routeToPath, useHashRoute } from './lib/router';
import {
  loadInquiries,
  loadReservations,
  loadSearchCriteria,
  STORAGE_KEYS,
  writeStored,
} from './lib/storage';
import {
  BookingDraft,
  ContactInquiry,
  PickupLocationId,
  Reservation,
  ReservationStatus,
  SearchCriteria,
  Vehicle,
  VehicleCategory,
} from './types';

const VALID_CATEGORIES: (VehicleCategory | 'all')[] = ['all', 'citadine', 'compacte', 'suv', 'pickup', 'camion', 'moto', 'scooter'];

function AppShell() {
  const route = useHashRoute();
  const { t, lang } = useI18n();
  const [criteria, setCriteria] = useState<SearchCriteria>(() => loadSearchCriteria());
  const [reservations, setReservations] = useState<Reservation[]>(() => loadReservations());
  const [inquiries, setInquiries] = useState<ContactInquiry[]>(() => loadInquiries());
  const [bookingVehicle, setBookingVehicle] = useState<Vehicle | null>(null);
  const [bookingDraft, setBookingDraft] = useState<BookingDraft | null>(null);

  const detailVehicle = useMemo(
    () =>
      route.name === 'vehicle' && route.vehicleId
        ? VEHICLES.find((vehicle) => vehicle.id === route.vehicleId)
        : undefined,
    [route.name, route.vehicleId]
  );

  useEffect(() => {
    writeStored(STORAGE_KEYS.reservations, reservations);
  }, [reservations]);

  useEffect(() => {
    writeStored(STORAGE_KEYS.inquiries, inquiries);
  }, [inquiries]);

  useEffect(() => {
    writeStored(STORAGE_KEYS.search, criteria);
  }, [criteria]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [route.name, route.vehicleId]);

  const categoryParam = route.query?.cat;
  useEffect(() => {
    if (route.name !== 'fleet' || !categoryParam) return;
    if (!VALID_CATEGORIES.includes(categoryParam as VehicleCategory | 'all')) return;
    setCriteria((current) =>
      current.category === categoryParam
        ? current
        : { ...current, category: categoryParam as SearchCriteria['category'] }
    );
  }, [categoryParam, route.name]);

  const openReservation = (vehicle: Vehicle, overrides: Partial<BookingDraft> = {}) => {
    setBookingVehicle(vehicle);
    setBookingDraft({
      vehicle,
      withDriver: false,
      locationId: criteria.location,
      startDate: criteria.startDate,
      endDate: criteria.endDate,
      ...overrides,
    });
  };

  const closeReservation = useCallback(() => {
    setBookingVehicle(null);
    setBookingDraft(null);
  }, []);

  const handleSearch = (next: SearchCriteria) => {
    setCriteria(next);
    navigate({ name: 'fleet' });
  };

  const handleReserveFromServices = (
    vehicle: Vehicle,
    options: {
      withDriver: boolean;
      locationId: PickupLocationId;
      startDate: string;
      endDate: string;
    }
  ) => {
    setCriteria((current) => ({
      ...current,
      location: options.locationId,
      startDate: options.startDate,
      endDate: options.endDate,
    }));
    openReservation(vehicle, options);
  };

  const handleConfirmReservation = (reservation: Reservation) => {
    setReservations((current) => [reservation, ...current]);
  };

  const handleDeleteReservation = (reference: string) => {
    setReservations((current) => current.filter((item) => item.reference !== reference));
  };

  const handleUpdateStatus = (reference: string, status: ReservationStatus) => {
    setReservations((current) =>
      current.map((item) => (item.reference === reference ? { ...item, status } : item))
    );
  };

  const handleSubmitInquiry = (inquiry: Omit<ContactInquiry, 'id' | 'createdAt'>) => {
    const created: ContactInquiry = {
      ...inquiry,
      id: `INQ-${Date.now().toString(36).toUpperCase()}`,
      createdAt: new Date().toISOString(),
    };
    setInquiries((current) => [created, ...current]);
  };

  const meta = useMemo(() => {
    const path = routeToPath(route);
    switch (route.name) {
      case 'home':
        return { title: t('meta.homeTitle'), description: t('meta.homeDescription'), path };
      case 'fleet':
        return { title: t('meta.fleetTitle'), description: t('meta.fleetDescription'), path };
      case 'sale':
        return { title: t('common.sale'), description: t('meta.fleetDescription'), path };
      case 'services':
        return { title: t('meta.servicesTitle'), description: t('meta.servicesDescription'), path };
      case 'about':
        return { title: t('meta.aboutTitle'), description: t('meta.aboutDescription'), path };
      case 'contact':
        return { title: t('meta.contactTitle'), description: t('meta.contactDescription'), path };
      case 'bookings':
        return { title: t('meta.bookingsTitle'), description: t('meta.bookingsDescription'), path };
      case 'legal':
        return { title: t('meta.legalTitle'), description: t('meta.legalDescription'), path };
      case 'vehicle': {
        if (!detailVehicle) {
          return {
            title: t('meta.vehicleNotFoundTitle'),
            description: t('meta.vehicleNotFoundDescription'),
            path,
          };
        }
        const localized = localizeVehicle(detailVehicle, lang);
        return {
          title: t('meta.vehicleTitle', { name: localized.name }),
          description: t('meta.vehicleDescription', {
            description: localized.description,
            price: localized.pricePerDay,
          }),
          path,
          image: detailVehicle.imageUrl
            ? `${siteConfig.siteUrl}${detailVehicle.imageUrl}`
            : undefined,
        };
      }
      default:
        return { title: t('meta.notFoundTitle'), description: t('meta.notFoundDescription'), path };
    }
  }, [detailVehicle, route, t, lang]);

  usePageMeta(meta);

  const renderRoute = () => {
    switch (route.name) {
      case 'home':
        return (
          <HomeView
            criteria={criteria}
            reservations={reservations}
            onUpdateSearch={setCriteria}
            onSearch={handleSearch}
            onReserve={openReservation}
          />
        );
      case 'fleet':
        return (
          <FleetView
            criteria={criteria}
            reservations={reservations}
            onUpdateSearch={setCriteria}
            onReserve={openReservation}
          />
        );
      case 'sale':
        return (
          <FleetView
            saleOnly
            criteria={criteria}
            reservations={reservations}
            onUpdateSearch={setCriteria}
            onReserve={openReservation}
          />
        );
      case 'services':
        return <ServicesView criteria={criteria} onReserveVehicle={handleReserveFromServices} />;
      case 'about':
        return <AboutView />;
      case 'contact':
        return <ContactView inquiries={inquiries} onSubmitInquiry={handleSubmitInquiry} />;
      case 'bookings':
        return (
          <BookingsView
            reservations={reservations}
            onDeleteReservation={handleDeleteReservation}
            onUpdateStatus={handleUpdateStatus}
          />
        );
      case 'legal':
        return <LegalView route={route} />;
      case 'vehicle':
        return detailVehicle ? (
          <VehicleDetailView
            vehicle={detailVehicle}
            criteria={criteria}
            reservations={reservations}
            onUpdateSearch={setCriteria}
            onReserve={openReservation}
          />
        ) : (
          <NotFoundView />
        );
      default:
        return <NotFoundView />;
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-surface text-ink">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[100] focus:rounded-xl focus:bg-brand-600 focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-white"
      >
        {t('common.skip')}
      </a>

      <Header route={route} reservationsCount={reservations.length} />

      <main id="main-content" tabIndex={-1} className="flex-1 scroll-mt-24 outline-none">
        {renderRoute()}
      </main>

      <Footer />

      <ReservationModal
        vehicle={bookingVehicle}
        draft={bookingDraft}
        reservations={reservations}
        onClose={closeReservation}
        onConfirm={handleConfirmReservation}
      />
    </div>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <AppShell />
    </ToastProvider>
  );
}
