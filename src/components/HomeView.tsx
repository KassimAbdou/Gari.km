import { useState } from 'react';
import {
  ArrowRight,
  BadgeCheck,
  CalendarCheck,
  CheckCircle2,
  Compass,
  Headphones,
  MapPin,
  MessageCircle,
  Mountain,
  PlaneLanding,
  ShieldCheck,
  Sparkles,
  Star,
  Timer,
  UserCheck,
  Waves,
} from 'lucide-react';
import { siteConfig, whatsappLink } from '../config/site';
import { CHOMONI_IMAGE_URL, HERO_IMAGE_URL, VEHICLES } from '../data/fleetData';
import { CUSTOMER_REVIEWS, GOOGLE_RATING, GOOGLE_REVIEW_COUNT } from '../data/reviews';
import { routeToHash } from '../lib/router';
import { formatEur } from '../lib/pricing';
import { TranslationKey, useI18n } from '../i18n';
import { localizedPickups } from '../i18n/fleet';
import { Reservation, SearchCriteria, Vehicle, VehicleCategory } from '../types';
import { Reveal } from './ui/Reveal';
import { SearchForm } from './ui/SearchForm';
import { VehicleCard } from './VehicleCard';

interface HomeViewProps {
  criteria: SearchCriteria;
  reservations: Reservation[];
  onUpdateSearch: (next: SearchCriteria) => void;
  onSearch: (criteria: SearchCriteria) => void;
  onReserve: (vehicle: Vehicle) => void;
}

type HomeFilter = VehicleCategory | 'popular';

const HOME_FILTERS: { id: HomeFilter; key: TranslationKey }[] = [
  { id: 'popular', key: 'home.filterPopular' },
  { id: 'citadine', key: 'category.citadine' },
  { id: 'compacte', key: 'category.compacte' },
  { id: 'suv', key: 'category.suv' },
  { id: 'pickup', key: 'category.pickup' },
  { id: 'camion', key: 'category.camion' },
  { id: 'moto', key: 'category.moto' },
  { id: 'scooter', key: 'category.scooter' },
];

const STEPS = [
  { icon: CalendarCheck, titleKey: 'home.step1Title', textKey: 'home.step1Text' },
  { icon: MessageCircle, titleKey: 'home.step2Title', textKey: 'home.step2Text' },
  { icon: PlaneLanding, titleKey: 'home.step3Title', textKey: 'home.step3Text' },
] as const;

const EXPERIENCE = [
  { icon: ShieldCheck, titleKey: 'home.exp1Title', textKey: 'home.exp1Text' },
  { icon: UserCheck, titleKey: 'home.exp2Title', textKey: 'home.exp2Text' },
  { icon: Headphones, titleKey: 'home.exp3Title', textKey: 'home.exp3Text' },
] as const;

const DESTINATIONS = [
  { icon: Mountain, nameKey: 'home.destKarthalaName', detailKey: 'home.destKarthalaDetail', timeKey: 'home.destKarthalaTime' },
  { icon: Waves, nameKey: 'home.destChomoniName', detailKey: 'home.destChomoniDetail', timeKey: 'home.destChomoniTime' },
  { icon: Compass, nameKey: 'home.destMitsamiouliName', detailKey: 'home.destMitsamiouliDetail', timeKey: 'home.destMitsamiouliTime' },
  { icon: Sparkles, nameKey: 'home.destLacName', detailKey: 'home.destLacDetail', timeKey: 'home.destLacTime' },
] as const;

export function HomeView({
  criteria,
  reservations,
  onUpdateSearch,
  onSearch,
  onReserve,
}: HomeViewProps) {
  const { t, lang } = useI18n();
  const [activeFilter, setActiveFilter] = useState<HomeFilter>('popular');

  const filteredVehicles = (
    activeFilter === 'popular'
      ? VEHICLES.filter((vehicle) => vehicle.popular)
      : VEHICLES.filter((vehicle) => vehicle.category === activeFilter)
  ).slice(0, 4);

  const cheapestVehicle = Math.min(...VEHICLES.map((vehicle) => vehicle.pricePerDay));
  const pickups = localizedPickups(lang);
  const whatsappMessage = t('whatsapp.default');
  const vehicleCount = VEHICLES.length;

  return (
    <>
      <section className="relative overflow-hidden border-b border-line/70 bg-[radial-gradient(circle_at_15%_0%,#F1F5F9_0%,transparent_38%),radial-gradient(circle_at_95%_10%,#FFFFFF_0%,transparent_32%),linear-gradient(180deg,#F7F8FA_0%,#F7F8FA_100%)]">
        <div className="pointer-events-none absolute -start-32 top-24 h-72 w-72 rounded-full border border-brand-200/50" aria-hidden="true" />
        <div className="pointer-events-none absolute -end-24 top-8 h-96 w-96 rounded-full border border-brand-200/40" aria-hidden="true" />
        <div className="mx-auto max-w-[1240px] px-4 pb-10 pt-12 sm:px-6 sm:pt-16 lg:px-8 lg:pb-12 dark:bg-black">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-8">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-surface-raised/80 px-3.5 py-1.5 text-xs font-semibold text-brand-800 shadow-sm backdrop-blur">
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                {t('home.badge')}
              </div>

              <h1 className="mt-5 max-w-3xl font-display text-4xl font-bold leading-[1.04] tracking-[-0.03em] text-ink text-balance sm:text-5xl lg:text-[56px]">
                {t('home.titleLead')}{' '}
                <span className="text-brand-600">{t('home.titleAccent')}</span>
              </h1>

              <p className="mt-5 max-w-2xl text-base leading-7 text-ink-muted sm:text-lg">{t('home.intro')}</p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <a
                  href={routeToHash({ name: 'fleet' })}
                  className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-3.5 text-sm font-semibold text-white shadow-lg shadow-brand-600/20 transition hover:bg-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2"
                >
                  {t('home.exploreFleet')}
                  <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                </a>
                <a
                  href={whatsappLink(whatsappMessage)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-line bg-surface-raised px-5 py-3.5 text-sm font-semibold text-ink shadow-sm transition hover:border-gold hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2"
                >
                  <MessageCircle className="h-4 w-4 text-brand-600" aria-hidden="true" />
                  {t('home.quote')}
                </a>
              </div>

              <ul className="mt-7 flex flex-wrap gap-x-6 gap-y-2 text-sm text-ink">
                {[t('home.benefitDeposit'), t('home.benefitDriver'), t('home.benefitReply')].map((item) => (
                  <li key={item} className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-brand-600" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-5">
              <div className="relative">
                <div className="overflow-hidden rounded-[28px] border border-line bg-surface-muted shadow-lift">
                  <div className="relative aspect-[4/5] sm:aspect-[16/12] lg:aspect-[4/5]">
                    <img
                      src={HERO_IMAGE_URL}
                      alt={t('home.heroImageAlt')}
                      fetchPriority="high"
                      className="h-full w-full object-cover"
                    />
                    <img src="/images/replacement-1.png" alt="" aria-hidden="true" className="absolute inset-0 h-full w-full object-cover" />
                    <div className="absolute inset-x-4 bottom-4 rounded-2xl border border-white/20 bg-white/10 p-4 text-white backdrop-blur-md">
                      <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-white/70">
                        {t('home.heroEyebrow')}
                      </p>
                      <p className="mt-1 font-display text-lg font-bold">{t('home.heroCaption')}</p>
                    </div>
                  </div>
                </div>

                <div className="absolute -start-3 top-5 rounded-2xl border border-line bg-surface-raised px-4 py-3 shadow-card sm:-start-5">
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-ink-muted">{t('common.from')}</p>
                  <p className="font-display text-2xl font-bold text-brand-700">
                    {formatEur(cheapestVehicle)}
                    <span className="text-xs font-medium text-ink-muted"> {t('common.perDay')}</span>
                  </p>
                </div>

                <div className="absolute -end-2 bottom-16 rounded-2xl border border-line bg-surface-raised px-4 py-3 shadow-card sm:-end-4">
                  <div className="flex items-center gap-2">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-100 text-brand-700">
                      <BadgeCheck className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-xs font-bold text-ink">{t('home.vehicleCount', { count: vehicleCount })}</p>
                      <p className="text-[10px] text-ink-muted">{t('home.vehicleCountSub')}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="relative z-10 mt-10 lg:-mb-8">
            <SearchForm
              criteria={criteria}
              onUpdate={onUpdateSearch}
              onSubmit={onSearch}
              submitLabel={t('search.submit')}
            />
          </div>
        </div>
      </section>

      <section className="border-b border-ink bg-ink pt-6 text-white lg:pt-16">
        <div className="mx-auto grid max-w-[1240px] grid-cols-2 gap-4 px-4 pb-6 sm:px-6 lg:grid-cols-4 lg:px-8">
          {[
            { value: `${vehicleCount}`, label: t('home.statVehicles') },
            { value: `${pickups.length}`, label: t('home.statPickups') },
            { value: t('common.sevenDays'), label: t('home.statDays') },
            { value: t('common.replyUnder30'), label: t('home.statReply') },
          ].map((stat) => (
            <div key={stat.label} className="rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-4">
              <p className="font-display text-2xl font-bold tracking-tight text-brand-300">{stat.value}</p>
              <p className="mt-0.5 text-xs font-medium text-white/55">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-[1240px] px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <Reveal className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-700">{t('home.fleetEyebrow')}</p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              {t('home.fleetTitle')}
            </h2>
            <p className="mt-2 text-base text-ink-muted">{t('home.fleetSub')}</p>
          </div>
          <a
            href={routeToHash({ name: 'fleet' })}
            className="inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-brand-700 transition hover:text-brand-800"
          >
            {t('home.viewAllFleet')}
            <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
          </a>
        </Reveal>

        <div className="mt-6 flex flex-wrap gap-2">
          {HOME_FILTERS.map((filter) => {
            const active = activeFilter === filter.id;
            return (
              <button
                key={filter.id}
                type="button"
                onClick={() => setActiveFilter(filter.id)}
                aria-pressed={active}
                className={`rounded-full border px-3.5 py-2 text-xs font-semibold transition ${
                  active
                    ? 'border-brand-600 bg-brand-600 text-white'
                    : 'border-line bg-surface-raised text-ink-muted hover:border-gold hover:text-ink'
                }`}
              >
                {t(filter.key)}
              </button>
            );
          })}
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {filteredVehicles.map((vehicle, index) => (
            <Reveal key={vehicle.id} delay={index * 60}>
              <VehicleCard vehicle={vehicle} criteria={criteria} reservations={reservations} onReserve={onReserve} />
            </Reveal>
          ))}
        </div>
      </section>

      <section className="border-y border-line bg-surface-muted/60">
        <div className="mx-auto max-w-[1240px] px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <Reveal className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-700">{t('home.stepsEyebrow')}</p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              {t('home.stepsTitle')}
            </h2>
            <p className="mt-3 text-base text-ink-muted">{t('home.stepsSub')}</p>
          </Reveal>

          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {STEPS.map((step, index) => {
              const Icon = step.icon;
              return (
                <Reveal key={step.titleKey} delay={index * 80}>
                  <div className="relative h-full rounded-2xl border border-line bg-surface-raised p-6 shadow-card">
                    <span className="absolute end-5 top-5 font-mono text-4xl font-bold text-brand-100">
                      0{index + 1}
                    </span>
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <h3 className="mt-5 font-display text-lg font-bold text-ink">{t(step.titleKey)}</h3>
                    <p className="mt-2 text-sm leading-6 text-ink-muted">{t(step.textKey)}</p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1240px] px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
          <Reveal className="lg:col-span-5">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-700">{t('home.expEyebrow')}</p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              {t('home.expTitle')}
            </h2>
            <p className="mt-3 text-base leading-7 text-ink-muted">{t('home.expSub')}</p>
            <a
              href={routeToHash({ name: 'about' })}
              className="mt-6 inline-flex items-center gap-2 rounded-xl border border-line bg-surface-raised px-5 py-3 text-sm font-semibold text-ink transition hover:border-gold hover:bg-surface-muted"
            >
              {t('home.expCta')}
              <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
            </a>
          </Reveal>

          <div className="grid gap-4 sm:grid-cols-3 lg:col-span-7">
            {EXPERIENCE.map((item, index) => {
              const Icon = item.icon;
              return (
                <Reveal key={item.titleKey} delay={index * 80}>
                  <div className="h-full rounded-2xl border border-line bg-surface-raised p-5 shadow-card">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <h3 className="mt-4 font-display text-base font-bold text-ink">{t(item.titleKey)}</h3>
                    <p className="mt-2 text-sm leading-6 text-ink-muted">{t(item.textKey)}</p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      <section className="border-y border-line bg-ink text-white">
        <div className="mx-auto grid max-w-[1240px] gap-10 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:items-center lg:px-8 lg:py-20">
          <Reveal className="lg:col-span-6">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-300">{t('home.deliveryEyebrow')}</p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl">{t('home.deliveryTitle')}</h2>
            <p className="mt-3 max-w-xl text-base leading-7 text-white/65">{t('home.deliverySub')}</p>
            <div className="mt-6 flex flex-wrap gap-2">
              {pickups.map((location) => (
                <span
                  key={location.id}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-white/80"
                >
                  <MapPin className="h-3 w-3 text-brand-300" aria-hidden="true" />
                  {location.shortLabel}
                  {location.deliveryFee > 0 ? ` · +${location.deliveryFee} €` : ` · ${t('home.deliveryFree')}`}
                </span>
              ))}
            </div>
            <a
              href={routeToHash({ name: 'services' })}
              className="mt-7 inline-flex items-center gap-2 rounded-xl bg-surface-raised px-5 py-3 text-sm font-semibold text-ink transition hover:bg-brand-50"
            >
              {t('home.deliveryCta')}
              <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
            </a>
          </Reveal>

          <Reveal className="lg:col-span-6" delay={100}>
            <div className="overflow-hidden rounded-[28px] border border-white/10">
              <img
                src={CHOMONI_IMAGE_URL}
                alt={t('home.chomoniAlt')}
                loading="lazy"
                className="aspect-[16/10] w-full object-cover"
              />
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3">
              {DESTINATIONS.map((destination) => {
                const Icon = destination.icon;
                return (
                  <div key={destination.nameKey} className="rounded-2xl border border-white/10 bg-white/5 p-3.5">
                    <div className="flex items-center gap-2">
                      <Icon className="h-4 w-4 text-brand-300" aria-hidden="true" />
                      <p className="text-sm font-semibold">{t(destination.nameKey)}</p>
                    </div>
                    <p className="mt-1 text-[11px] text-white/55">{t(destination.detailKey)}</p>
                    <p className="mt-1 text-[11px] font-medium text-white/70">{t(destination.timeKey)}</p>
                  </div>
                );
              })}
            </div>
          </Reveal>
        </div>
      </section>

      <section className="border-y border-line bg-surface-muted/60">
        <div className="mx-auto max-w-[1240px] px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <Reveal className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-700">{t('home.reviewsEyebrow')}</p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              {t('home.reviewsTitle', { rating: GOOGLE_RATING.toFixed(1), count: GOOGLE_REVIEW_COUNT })}
            </h2>
            <p className="mt-3 flex items-center justify-center gap-1.5 text-base text-ink-muted" aria-hidden="true">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className="h-4 w-4 fill-brand-600 text-brand-600" />
              ))}
            </p>
            <p className="mt-3 text-base text-ink-muted">{t('home.reviewsSub')}</p>
          </Reveal>

          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {CUSTOMER_REVIEWS.map((review, index) => (
              <Reveal key={review.author} delay={index * 80}>
                <figure className="h-full rounded-2xl border border-line bg-surface-raised p-6 shadow-card">
                  <div className="flex gap-0.5 text-brand-600" aria-label={t('home.reviewsTitle', { rating: GOOGLE_RATING.toFixed(1), count: GOOGLE_REVIEW_COUNT })}>
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-brand-600" aria-hidden="true" />
                    ))}
                  </div>
                  <blockquote className="mt-4 text-sm leading-6 text-ink">“{review.quote}”</blockquote>
                  <figcaption className="mt-5 border-t border-line pt-4">
                    <p className="text-sm font-semibold text-ink">{review.author}</p>
                    <p className="mt-0.5 text-xs text-ink-muted">{review.authorMeta}</p>
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1240px] px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <Reveal>
          <div className="relative overflow-hidden rounded-[28px] border border-brand-200 bg-[linear-gradient(120deg,#F1F5F9_0%,#F7F8FA_55%,#FFFFFF_100%)] p-8 sm:p-10 lg:p-12">
            <div className="pointer-events-none absolute -end-10 -top-10 h-48 w-48 rounded-full border border-brand-200/70" aria-hidden="true" />
            <div className="relative grid gap-6 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-8">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-700">{t('home.ctaEyebrow')}</p>
                <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
                  {t('home.ctaTitle')}
                </h2>
                <p className="mt-3 max-w-2xl text-base text-ink-muted">{t('home.ctaText')}</p>
              </div>
              <div className="flex flex-col gap-3 lg:col-span-4 lg:items-end">
                <a
                  href={whatsappLink(whatsappMessage)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3.5 text-sm font-semibold text-white shadow-lg shadow-emerald-600/20 transition hover:bg-emerald-700 sm:w-auto"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  {t('home.ctaWhatsapp')}
                </a>
                <a
                  href={`tel:${siteConfig.phoneE164}`}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-line bg-surface-raised px-5 py-3.5 text-sm font-semibold text-ink transition hover:bg-surface-muted sm:w-auto"
                >
                  <Timer className="h-4 w-4 text-brand-600" aria-hidden="true" />
                  {siteConfig.phoneDisplay}
                </a>
              </div>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
