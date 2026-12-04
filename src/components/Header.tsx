import { useEffect, useRef, useState } from 'react';
import {
  CalendarCheck,
  CarFront,
  Clock,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  X,
} from 'lucide-react';
import { siteConfig, whatsappLink } from '../config/site';
import { TranslationKey, useI18n } from '../i18n';
import { AppRoute, routeToHash, RouteName } from '../lib/router';
import { LanguageSwitcher } from './ui/LanguageSwitcher';
import { ThemeToggle } from './ui/ThemeToggle';

interface HeaderProps {
  route: AppRoute;
  reservationsCount: number;
}

const NAV_ITEMS: { route: AppRoute; key: TranslationKey; match: RouteName[] }[] = [
  { route: { name: 'home' }, key: 'common.home', match: ['home'] },
  { route: { name: 'fleet' }, key: 'common.fleet', match: ['fleet', 'vehicle'] },
  { route: { name: 'sale' }, key: 'common.sale', match: ['sale'] },
  { route: { name: 'services' }, key: 'common.services', match: ['services'] },
  { route: { name: 'about' }, key: 'common.about', match: ['about'] },
  { route: { name: 'contact' }, key: 'common.contact', match: ['contact'] },
];

export function Header({ route, reservationsCount }: HeaderProps) {
  const { t } = useI18n();
  const [mobileOpen, setMobileOpen] = useState(false);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const whatsappMessage = t('whatsapp.default');
  const hours = t('site.hours');
  const address = t('site.address');

  useEffect(() => {
    setMobileOpen(false);
  }, [route.name, route.vehicleId]);

  useEffect(() => {
    if (!mobileOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileOpen(false);
        return;
      }

      if (event.key !== 'Tab' || !drawerRef.current) return;
      const focusable = Array.from(
        drawerRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      ).filter((element) => element.offsetParent !== null);

      if (focusable.length === 0) {
        event.preventDefault();
        drawerRef.current.focus();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', handleKey);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKey);
      menuButtonRef.current?.focus({ preventScroll: true });
    };
  }, [mobileOpen]);

  const isActive = (item: (typeof NAV_ITEMS)[number]) => item.match.includes(route.name);

  return (
    <>
      <div className="border-b border-brand-800/10 bg-ink text-white">
        <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-2 px-4 py-2 text-[11px] font-medium tracking-wide sm:px-6 lg:px-8">
          <p className="flex items-center gap-2">
            <span className="inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
            {t('header.topBar')}
          </p>
          <div className="flex items-center gap-4">
            <a
              href={`tel:${siteConfig.phoneE164}`}
              className="inline-flex items-center gap-1.5 transition hover:text-brand-200"
            >
              <Phone className="h-3 w-3" aria-hidden="true" />
              {siteConfig.phoneDisplay}
            </a>
            <span className="hidden items-center gap-1.5 text-white/70 sm:inline-flex">
              <Clock className="h-3 w-3" aria-hidden="true" />
              {hours}
            </span>
          </div>
        </div>
      </div>

      <header className="sticky top-0 z-40 border-b border-line/80 bg-surface/85 backdrop-blur-xl">
        <div className="mx-auto flex h-[72px] max-w-[1240px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <a
            href={routeToHash({ name: 'home' })}
            className="group flex shrink-0 items-center gap-2.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2"
            aria-label={t('header.logoAria', { name: siteConfig.name })}
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600 text-white shadow-sm transition group-hover:bg-brand-700">
              <img src="/favicon-32x32.png" alt="" aria-hidden="true" draggable={false} className="h-8 w-8 shrink-0 select-none object-contain" />
            </span>
            <span className="hidden flex-col leading-none sm:flex">
              <span className="font-display text-[17px] font-bold tracking-tight text-ink">
                {siteConfig.name}
              </span>
              <span className="mt-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-muted">
                {t('common.moroni')}
              </span>
            </span>
          </a>

          <nav aria-label={t('common.mainNav')} className="hidden items-center gap-1 lg:flex">
            {NAV_ITEMS.map((item) => {
              const active = isActive(item);
              return (
                <a
                  key={item.key}
                  href={routeToHash(item.route)}
                  aria-current={active ? 'page' : undefined}
                  className={`relative rounded-lg px-3.5 py-2 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold ${
                    active ? 'text-brand-700' : 'text-ink-muted hover:bg-surface-muted hover:text-ink'
                  }`}
                >
                  {t(item.key)}
                  {active && (
                    <span
                      className="absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full bg-brand-600"
                      aria-hidden="true"
                    />
                  )}
                </a>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <ThemeToggle className="hidden md:inline-flex" />
            <LanguageSwitcher compact className="hidden md:inline-flex" id="lang-desktop" />

            <a
              href={routeToHash({ name: 'bookings' })}
              className="hidden items-center gap-2 rounded-xl border border-line bg-surface-raised px-3 py-2 text-sm font-semibold text-ink transition hover:border-gold hover:bg-surface-muted sm:inline-flex"
            >
              <CalendarCheck className="h-4 w-4 text-brand-600" aria-hidden="true" />
              <span className="hidden md:inline">{t('common.bookings')}</span>
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-600 px-1.5 text-[11px] font-bold text-white tabular-nums">
                {reservationsCount}
              </span>
            </a>

            <a
              href={whatsappLink(whatsappMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 sm:inline-flex"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              {t('common.whatsapp')}
            </a>

            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setMobileOpen(true)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-surface-raised text-ink transition hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold lg:hidden"
              aria-label={t('common.openMenu')}
              aria-expanded={mobileOpen}
              aria-controls="mobile-navigation"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {mobileOpen && (
        <div className="fixed inset-0 z-[60] lg:hidden" role="dialog" aria-modal="true" aria-label={t('common.mobileNav')}>
          <button
            type="button"
            className="absolute inset-0 animate-fade-in bg-ink/50 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
            aria-label={t('common.closeMenu')}
            tabIndex={-1}
          />
          <div
            ref={drawerRef}
            id="mobile-navigation"
            tabIndex={-1}
            className="absolute inset-y-0 end-0 flex w-[88%] max-w-sm animate-slide-in flex-col overflow-y-auto bg-surface-raised shadow-2xl outline-none"
          >
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <span className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white">
                  <CarFront className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="font-display text-base font-bold text-ink">{siteConfig.name}</span>
              </span>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={() => setMobileOpen(false)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-line text-ink-muted transition hover:bg-surface-muted hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                aria-label={t('common.closeMenu')}
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <nav aria-label={t('common.mobileNav')} className="flex flex-col gap-1 px-3 py-4">
              {NAV_ITEMS.map((item) => (
                <a
                  key={item.key}
                  href={routeToHash(item.route)}
                  aria-current={isActive(item) ? 'page' : undefined}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-xl px-4 py-3 text-base font-semibold transition ${
                    isActive(item)
                      ? 'bg-brand-50 text-brand-700'
                      : 'text-ink hover:bg-surface-muted'
                  }`}
                >
                  {t(item.key)}
                </a>
              ))}
              <a
                href={routeToHash({ name: 'bookings' })}
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-between rounded-xl px-4 py-3 text-base font-semibold text-ink transition hover:bg-surface-muted"
              >
                <span>{t('common.bookings')}</span>
                <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-brand-600 px-2 text-xs font-bold text-white tabular-nums">
                  {reservationsCount}
                </span>
              </a>
            </nav>

            <div className="border-t border-line px-5 py-4">
              <LanguageSwitcher className="w-full justify-start" id="lang-mobile" />
            </div>

            <div className="mt-auto border-t border-line p-5">
              <a
                href={whatsappLink(whatsappMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                {t('header.writeWhatsapp')}
              </a>
              <div className="mt-4 flex flex-col gap-3 text-sm text-ink-muted">
                <a href={`tel:${siteConfig.phoneE164}`} className="flex items-center gap-2 hover:text-ink">
                  <Phone className="h-4 w-4 text-brand-600" aria-hidden="true" />
                  {siteConfig.phoneDisplay}
                </a>
                <a href={`mailto:${siteConfig.email}`} className="flex items-center gap-2 hover:text-ink">
                  <Mail className="h-4 w-4 text-brand-600" aria-hidden="true" />
                  {siteConfig.email}
                </a>
                <p className="flex items-start gap-2">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" aria-hidden="true" />
                  {address}
                </p>
                <p className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-brand-600" aria-hidden="true" />
                  {hours}
                </p>
              </div>
              <p className="mt-5 text-[11px] font-medium uppercase tracking-[0.14em] text-ink-muted/70">
                {t(('route.' + route.name) as TranslationKey)}
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
