import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Building2,
  CalendarDays,
  CheckCircle2,
  Clock,
  Compass,
  Fuel,
  Headset,
  MapPin,
  MessageCircle,
  Mountain,
  PlaneLanding,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Users,
  Wallet,
  Car,
  Handshake,
} from 'lucide-react';
import { siteConfig, whatsappLink } from '../config/site';
import { VEHICLES } from '../data/fleetData';
import { addDays, todayIso } from '../lib/dates';
import { buildRentalQuote, formatEur, formatKmf } from '../lib/pricing';
import { routeToHash } from '../lib/router';
import { useI18n } from '../i18n';
import { localizeVehicle, localizedPickups } from '../i18n/fleet';
import { PickupLocationId, SearchCriteria, Vehicle } from '../types';
import { Reveal } from './ui/Reveal';
import { BrandsStrip } from './BrandsStrip';

interface ServicesViewProps {
  criteria: SearchCriteria;
  onReserveVehicle: (
    vehicle: Vehicle,
    options: {
      withDriver: boolean;
      locationId: PickupLocationId;
      startDate: string;
      endDate: string;
    }
  ) => void;
}

const CORE_SERVICES = [
  {
    icon: PlaneLanding,
    titleKey: 'services.core1Title',
    textKey: 'services.core1Text',
    pointKeys: ['services.core1P1', 'services.core1P2', 'services.core1P3'],
  },
  {
    icon: UserCheck,
    titleKey: 'services.core2Title',
    textKey: 'services.core2Text',
    pointKeys: ['services.core2P1', 'services.core2P2', 'services.core2P3'],
  },
  {
    icon: ShieldCheck,
    titleKey: 'services.core3Title',
    textKey: 'services.core3Text',
    pointKeys: ['services.core3P1', 'services.core3P2', 'services.core3P3'],
  },
  {
    icon: Car,
    titleKey: 'services.core4Title',
    textKey: 'services.core4Text',
    pointKeys: ['services.core4P1', 'services.core4P2', 'services.core4P3'],
  },
  {
    icon: Handshake,
    titleKey: 'services.core5Title',
    textKey: 'services.core5Text',
    pointKeys: ['services.core5P1', 'services.core5P2', 'services.core5P3'],
  },
] as const;

const USE_CASES = [
  { icon: Mountain, titleKey: 'services.use1Title', textKey: 'services.use1Text' },
  { icon: Users, titleKey: 'services.use2Title', textKey: 'services.use2Text' },
  { icon: Building2, titleKey: 'services.use3Title', textKey: 'services.use3Text' },
  { icon: Sparkles, titleKey: 'services.use4Title', textKey: 'services.use4Text' },
] as const;

const NEED_ITEMS = [
  { icon: Clock, key: 'services.need1' },
  { icon: Compass, key: 'services.need2' },
  { icon: Fuel, key: 'services.need3' },
  { icon: Wallet, key: 'services.need4' },
] as const;

export function ServicesView({ criteria, onReserveVehicle }: ServicesViewProps) {
  const { t, lang, tp, formatDateRange } = useI18n();
  const [vehicleId, setVehicleId] = useState(VEHICLES[0].id);
  const [startDate, setStartDate] = useState(criteria.startDate || todayIso());
  const [days, setDays] = useState(5);
  const [withDriver, setWithDriver] = useState(false);
  const [locationId, setLocationId] = useState<PickupLocationId>(criteria.location);

  const pickups = localizedPickups(lang);
  const rawVehicle = VEHICLES.find((item) => item.id === vehicleId) ?? VEHICLES[0];
  const vehicle = useMemo(() => localizeVehicle(rawVehicle, lang), [rawVehicle, lang]);
  const endDate = addDays(startDate, days);
  const driverActive = Boolean(rawVehicle.driverRequired || (rawVehicle.driverOptionAvailable && withDriver));
  const quote = useMemo(
    () => buildRentalQuote(rawVehicle, startDate, endDate, { withDriver: driverActive, locationId }),
    [driverActive, endDate, locationId, startDate, rawVehicle]
  );
  const location = pickups.find((item) => item.id === locationId) ?? pickups[0];
  const hours = t('site.hours');

  return (
    <>
      <section className="border-b border-line bg-[radial-gradient(circle_at_85%_0%,#F1F5F9_0%,transparent_45%)]">
        <div className="mx-auto max-w-[1240px] px-4 pb-12 pt-12 sm:px-6 lg:px-8 lg:pt-16">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-700">
            {t('services.eyebrow')}
          </p>
          <h1 className="mt-2 max-w-3xl font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl lg:text-5xl">
            {t('services.title')}
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-7 text-ink-muted">{t('services.sub')}</p>
        </div>
      </section>

      <section className="mx-auto max-w-[1240px] px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid gap-5 md:grid-cols-3">
          {CORE_SERVICES.map((service, index) => {
            const Icon = service.icon;
            return (
              <Reveal key={service.titleKey} delay={index * 70}>
                <article className="flex h-full flex-col rounded-2xl border border-line bg-surface-raised p-6 shadow-card">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h2 className="mt-4 font-display text-lg font-bold text-ink">{t(service.titleKey)}</h2>
                  <p className="mt-2 text-sm leading-6 text-ink-muted">{t(service.textKey)}</p>
                  <ul className="mt-4 space-y-1.5 border-t border-line pt-4">
                    {service.pointKeys.map((pointKey) => (
                      <li key={pointKey} className="flex items-start gap-2 text-sm text-ink">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" aria-hidden="true" />
                        {t(pointKey)}
                      </li>
                    ))}
                  </ul>
                </article>
              </Reveal>
            );
          })}
        </div>

        <div className="mt-8 grid gap-4 rounded-2xl border border-line bg-surface-muted/60 p-5 sm:grid-cols-2 lg:grid-cols-4">
          {USE_CASES.map((useCase) => {
            const Icon = useCase.icon;
            return (
              <div key={useCase.titleKey} className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-surface-raised text-brand-700 shadow-sm">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-sm font-bold text-ink">{t(useCase.titleKey)}</h3>
                  <p className="mt-0.5 text-xs leading-5 text-ink-muted">{t(useCase.textKey)}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <BrandsStrip />

      <section className="border-y border-line bg-surface-muted/50">
        <div className="mx-auto max-w-[1240px] px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-7">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-700">
                {t('services.simulatorEyebrow')}
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                {t('services.simulatorTitle')}
              </h2>
              <p className="mt-2 text-sm leading-6 text-ink-muted">{t('services.simulatorText')}</p>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <label className="flex flex-col gap-1.5">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                    {t('services.model')}
                  </span>
                  <select
                    value={vehicleId}
                    onChange={(event) => setVehicleId(event.target.value)}
                    className="w-full rounded-xl border border-line bg-surface-raised px-3.5 py-2.5 text-sm text-ink outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-gold/10"
                  >
                    {VEHICLES.map((item) => {
                      const localized = localizeVehicle(item, lang);
                      return (
                        <option key={item.id} value={item.id}>
                          {localized.name} — {item.pricePerDay} € {t('common.perDaySlash')}
                        </option>
                      );
                    })}
                  </select>
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                    {t('services.pickup')}
                  </span>
                  <select
                    value={locationId}
                    onChange={(event) => setLocationId(event.target.value as PickupLocationId)}
                    className="w-full rounded-xl border border-line bg-surface-raised px-3.5 py-2.5 text-sm text-ink outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-gold/10"
                  >
                    {pickups.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.label}
                        {item.deliveryFee > 0 ? ` (+${item.deliveryFee} €)` : ''}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                    {t('services.start')}
                  </span>
                  <input
                    type="date"
                    min={todayIso()}
                    value={startDate}
                    onChange={(event) => setStartDate(event.target.value)}
                    className="w-full rounded-xl border border-line bg-surface-raised px-3.5 py-2.5 font-mono text-sm text-ink outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-gold/10"
                  />
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                    <span>{t('services.duration')}</span>
                    <span className="font-mono text-ink">
                      {days} {t('common.daysUnit')}
                    </span>
                  </span>
                  <input
                    type="range"
                    min={1}
                    max={30}
                    value={days}
                    onChange={(event) => setDays(Number(event.target.value))}
                    className="mt-2 w-full cursor-pointer accent-brand-600"
                    aria-label={t('services.durationAria', { days })}
                  />
                </label>
              </div>

              <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-xl border border-line bg-surface-raised p-3.5">
                <input
                  type="checkbox"
                  disabled={!rawVehicle.driverOptionAvailable || Boolean(rawVehicle.driverRequired)}
                  checked={driverActive}
                  onChange={(event) => setWithDriver(event.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-line text-brand-600 focus:ring-gold"
                />
                <span className="text-sm leading-5 text-ink">
                  <span className="font-semibold">
                    {rawVehicle.driverRequired
                      ? t('common.driverIncluded')
                      : rawVehicle.driverOptionAvailable
                        ? t('common.driverAdd')
                        : t('common.driverUnavailable')}
                  </span>
                  <span className="block text-xs text-ink-muted">
                    {rawVehicle.driverOptionAvailable
                      ? t('services.driverHelp', { price: rawVehicle.driverPricePerDay })
                      : t('services.driverMoto')}
                  </span>
                </span>
              </label>
            </div>

            <aside className="lg:col-span-5">
              <div className="rounded-2xl border border-line bg-surface-raised p-5 shadow-card lg:sticky lg:top-24">
                <div className="flex items-center gap-2">
                  <CalendarDays className="h-4 w-4 text-brand-600" aria-hidden="true" />
                  <h3 className="font-display text-base font-bold text-ink">{t('services.estimateTitle')}</h3>
                </div>
                <p className="mt-1 text-xs text-ink-muted">
                  {t('services.estimateSummary', {
                    vehicle: vehicle.name,
                    range: formatDateRange(startDate, endDate),
                    days: tp('common.dayCount', quote.days),
                  })}
                </p>

                <dl className="mt-4 space-y-2.5 border-b border-line pb-4 text-sm">
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-ink-muted">
                      {t('services.lineVehicle', {
                        price: formatEur(quote.effectiveDaily),
                        days: quote.days,
                        unit: t('common.daysUnit'),
                      })}
                    </dt>
                    <dd className="font-mono font-semibold text-ink">{formatEur(quote.vehicleTotal)}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-ink-muted">{t('services.lineDriver')}</dt>
                    <dd className="font-mono font-semibold text-ink">
                      {quote.driverTotal === 0 ? '—' : formatEur(quote.driverTotal)}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-ink-muted">{t('services.lineDelivery', { location: location.shortLabel })}</dt>
                    <dd className="font-mono font-semibold text-emerald-700">
                      {quote.deliveryFee === 0 ? t('common.free') : formatEur(quote.deliveryFee)}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-ink-muted">{t('services.lineDeposit')}</dt>
                    <dd className="font-mono text-ink-muted">{quote.deposit > 0 ? formatEur(quote.deposit) : t('common.depositToConfirm')}</dd>
                  </div>
                </dl>

                <div className="mt-4 flex items-end justify-between gap-2">
                  <span className="text-xs font-semibold text-ink-muted">{t('services.total')}</span>
                  <span className="text-end">
                    <span className="block font-mono text-2xl font-bold text-brand-700">
                      {formatEur(quote.total)}
                    </span>
                    <span className="block text-[11px] text-ink-muted">≈ {formatKmf(quote.total)}</span>
                  </span>
                </div>

                {quote.weeklyRateApplied && (
                  <p className="mt-3 flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-2 text-[11px] font-semibold text-emerald-800">
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    {t('services.weekly')}
                  </p>
                )}

                <button
                  type="button"
                  onClick={() =>
                    onReserveVehicle(rawVehicle, {
                      withDriver: driverActive,
                      locationId,
                      startDate,
                      endDate,
                    })
                  }
                  className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2"
                >
                  {t('services.reserve')}
                  <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                </button>
                <p className="mt-2 text-center text-[11px] leading-4 text-ink-muted">{t('services.noPayment')}</p>
              </div>
            </aside>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1240px] px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid gap-8 lg:grid-cols-2">
          <Reveal>
            <div className="rounded-2xl border border-line bg-surface-raised p-6 shadow-card">
              <h2 className="font-display text-xl font-bold text-ink">{t('services.pickupTitle')}</h2>
              <ul className="mt-4 divide-y divide-line">
                {pickups.map((item) => (
                  <li key={item.id} className="flex items-start justify-between gap-4 py-3 first:pt-0 last:pb-0">
                    <div className="flex items-start gap-3">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" aria-hidden="true" />
                      <div>
                        <p className="text-sm font-semibold text-ink">{item.label}</p>
                        <p className="mt-0.5 text-xs leading-5 text-ink-muted">{item.details}</p>
                      </div>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold ${
                        item.deliveryFee === 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-brand-50 text-brand-700'
                      }`}
                    >
                      {item.deliveryFee === 0 ? t('services.offered') : `+${item.deliveryFee} €`}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>

          <Reveal delay={80}>
            <div className="flex h-full flex-col rounded-2xl border border-line bg-ink p-6 text-white">
              <div className="flex items-center gap-2">
                <Headset className="h-5 w-5 text-brand-300" aria-hidden="true" />
                <h2 className="font-display text-xl font-bold">{t('services.needTitle')}</h2>
              </div>
              <p className="mt-2 text-sm leading-6 text-white/70">{t('services.needText')}</p>
              <ul className="mt-4 space-y-2 text-sm text-white/80">
                {NEED_ITEMS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <li key={item.key} className="flex items-center gap-2">
                      <Icon className="h-4 w-4 shrink-0 text-brand-300" aria-hidden="true" />
                      {t(item.key)}
                    </li>
                  );
                })}
              </ul>
              <div className="mt-auto flex flex-col gap-2 pt-6 sm:flex-row">
                <a
                  href={whatsappLink(t('whatsapp.default'))}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  {t('common.whatsapp')}
                </a>
                <a
                  href={routeToHash({ name: 'contact' })}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/5 px-4 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
                >
                  {t('services.form')}
                </a>
              </div>
              <p className="mt-3 text-xs text-white/50">
                {t('services.contactLine', { phone: siteConfig.phoneDisplay, hours })}
              </p>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
