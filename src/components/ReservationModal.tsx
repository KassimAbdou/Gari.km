import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  CalendarDays,
  CheckCircle2,
  Copy,
  Download,
  Info,
  MapPin,
  MessageCircle,
  ShieldCheck,
  User,
} from 'lucide-react';
import { addDays, calculateRentalDays, isPastDate, todayIso } from '../lib/dates';
import { createReservationReference, findConflictingReservation } from '../lib/availability';
import { buildRentalQuote, formatEur, formatKmf } from '../lib/pricing';
import {
  BookingContext,
  buildReservationSummaryText,
  buildWhatsAppSummary,
  buildWhatsAppUrl,
  copyText,
  downloadReservationIcs,
} from '../lib/booking';
import { isValidEmail, isValidPhone, normalizePhone } from '../lib/validation';
import { PICKUP_LOCATIONS } from '../data/fleetData';
import { useI18n } from '../i18n';
import { localizePickup, localizeVehicle } from '../i18n/fleet';
import { Modal } from './ui/Modal';
import { useToast } from './ui/ToastProvider';
import { VehicleVisual } from './VehicleVisual';
import { BookingDraft, PickupLocationId, Reservation, Vehicle } from '../types';

interface ReservationModalProps {
  vehicle: Vehicle | null;
  draft: BookingDraft | null;
  reservations: Reservation[];
  onClose: () => void;
  onConfirm: (reservation: Reservation) => void;
}

export function ReservationModal({
  vehicle: rawVehicle,
  draft,
  reservations,
  onClose,
  onConfirm,
}: ReservationModalProps) {
  const { notify } = useToast();
  const { t, lang, tp, intlLocale, formatDateRange } = useI18n();
  const [locationId, setLocationId] = useState<PickupLocationId>('hahaya');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [withDriver, setWithDriver] = useState(false);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [flightNumber, setFlightNumber] = useState('');
  const [notes, setNotes] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [error, setError] = useState('');
  const [confirmed, setConfirmed] = useState<Reservation | null>(null);

  useEffect(() => {
    if (!rawVehicle) return;
    setLocationId(draft?.locationId ?? 'hahaya');
    setStartDate(draft?.startDate ?? '');
    setEndDate(draft?.endDate ?? '');
    setWithDriver(Boolean(rawVehicle.driverRequired || draft?.withDriver));
    setCustomerName('');
    setCustomerPhone('');
    setCustomerEmail('');
    setFlightNumber('');
    setNotes('');
    setTermsAccepted(false);
    setError('');
    setConfirmed(null);
  }, [rawVehicle, draft]);

  const vehicle = useMemo(
    () => (rawVehicle ? localizeVehicle(rawVehicle, lang) : null),
    [rawVehicle, lang]
  );
  const pickups = useMemo(() => PICKUP_LOCATIONS.map((p) => localizePickup(p, lang)), [lang]);
  const ctx: BookingContext = useMemo(() => ({ t, lang, intlLocale }), [t, lang, intlLocale]);

  const quote = useMemo(
    () =>
      rawVehicle
        ? buildRentalQuote(rawVehicle, startDate, endDate, { withDriver, locationId })
        : null,
    [endDate, locationId, startDate, rawVehicle, withDriver]
  );

  if (!rawVehicle || !vehicle || !quote) return null;

  const selectedLocation = pickups.find((item) => item.id === locationId) ?? pickups[0];
  const rawSelectedLocation = PICKUP_LOCATIONS.find((item) => item.id === locationId) ?? PICKUP_LOCATIONS[0];
  const driverActive = Boolean(rawVehicle.driverRequired || (rawVehicle.driverOptionAvailable && withDriver));
  const days = calculateRentalDays(startDate, endDate);
  const hours = t('site.hours');

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!startDate || !endDate) {
      setError(t('reservation.errorDates'));
      return;
    }
    if (isPastDate(startDate)) {
      setError(t('reservation.errorPast'));
      return;
    }
    if (endDate <= startDate) {
      setError(t('reservation.errorOrder'));
      return;
    }
    if (customerName.trim().length < 3) {
      setError(t('reservation.errorName'));
      return;
    }
    if (!isValidPhone(customerPhone)) {
      setError(t('reservation.errorPhone'));
      return;
    }
    if (!isValidEmail(customerEmail)) {
      setError(t('reservation.errorEmail'));
      return;
    }
    if (!termsAccepted) {
      setError(t('reservation.errorTerms'));
      return;
    }

    const conflict = findConflictingReservation(rawVehicle.id, startDate, endDate, reservations);
    if (conflict) {
      setError(
        t('reservation.errorConflict', {
          range: formatDateRange(conflict.startDate, conflict.endDate),
        })
      );
      return;
    }

    setError('');
    const reservation: Reservation = {
      reference: createReservationReference(),
      vehicleId: rawVehicle.id,
      vehicleName: rawVehicle.name,
      categoryLabel: rawVehicle.categoryLabel,
      locationId: rawSelectedLocation.id,
      locationLabel: rawSelectedLocation.label,
      startDate,
      endDate,
      days,
      withDriver: driverActive,
      dailyVehiclePrice: quote.effectiveDaily,
      driverTotal: quote.driverTotal,
      deliveryFee: quote.deliveryFee,
      totalEstimated: quote.total,
      deposit: rawVehicle.deposit,
      customerName: customerName.trim(),
      customerPhone: normalizePhone(customerPhone),
      customerEmail: customerEmail.trim(),
      flightNumber: flightNumber.trim(),
      notes: notes.trim(),
      status: 'pending',
      termsAccepted: true,
      createdAt: new Date().toISOString(),
    };

    onConfirm(reservation);
    setConfirmed(reservation);
  };

  const handleCopy = async () => {
    if (!confirmed) return;
    const copied = await copyText(buildReservationSummaryText(confirmed, ctx));
    notify({
      tone: copied ? 'success' : 'error',
      title: copied ? t('bookings.toastCopied') : t('bookings.toastCopyFailedTitle'),
      description: copied ? t('bookings.toastCopyDesc') : t('bookings.toastCopyFailedDesc'),
    });
  };

  const handleDownload = () => {
    if (!confirmed) return;
    downloadReservationIcs(confirmed, ctx);
    notify({
      tone: 'success',
      title: t('bookings.toastCalendar'),
      description: t('bookings.toastCalendarDescLong'),
    });
  };

  return (
    <Modal open onClose={onClose} labelledBy="reservation-title" size="xl">
      <div className="border-b border-line bg-surface-muted/60 px-5 py-4 pe-14 sm:px-7">
        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-brand-700">
          {t('reservation.eyebrow')}
        </p>
        <h2 id="reservation-title" className="mt-1 font-display text-xl font-bold tracking-tight text-ink sm:text-2xl">
          {confirmed ? t('reservation.savedTitle') : t('reservation.title', { vehicle: vehicle.name })}
        </h2>
      </div>

      {confirmed ? (
        <div className="overflow-y-auto px-5 py-6 sm:px-7">
          <div className="flex items-start gap-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-5" role="status">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white">
              <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
            </span>
            <div>
              <p className="font-display text-lg font-bold text-emerald-950">
                {t('reservation.ready', { reference: confirmed.reference })}
              </p>
              <p className="mt-1 text-sm leading-6 text-emerald-900/80">{t('reservation.readyText')}</p>
            </div>
          </div>

          <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_340px]">
            <div className="rounded-2xl border border-line bg-surface-raised p-5">
              <h3 className="font-display text-base font-bold text-ink">{t('reservation.detailTitle')}</h3>
              <dl className="mt-4 space-y-3 text-sm">
                <div className="flex items-start justify-between gap-4">
                  <dt className="text-ink-muted">{t('reservation.reference')}</dt>
                  <dd className="font-mono font-bold text-brand-700">{confirmed.reference}</dd>
                </div>
                <div className="flex items-start justify-between gap-4">
                  <dt className="text-ink-muted">{t('reservation.vehicle')}</dt>
                  <dd className="text-end font-semibold text-ink">{confirmed.vehicleName}</dd>
                </div>
                <div className="flex items-start justify-between gap-4">
                  <dt className="text-ink-muted">{t('reservation.period')}</dt>
                  <dd className="text-end font-medium text-ink">
                    {formatDateRange(confirmed.startDate, confirmed.endDate)}
                    <span className="block text-xs text-ink-muted">{tp('common.dayCount', confirmed.days)}</span>
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-4">
                  <dt className="text-ink-muted">{t('reservation.pickup')}</dt>
                  <dd className="text-end font-medium text-ink">{selectedLocation.label}</dd>
                </div>
                <div className="flex items-start justify-between gap-4">
                  <dt className="text-ink-muted">{t('reservation.driver')}</dt>
                  <dd className="text-end font-medium text-ink">
                    {confirmed.withDriver ? t('common.yes') : t('common.no')}
                  </dd>
                </div>
                {confirmed.flightNumber && (
                  <div className="flex items-start justify-between gap-4">
                    <dt className="text-ink-muted">{t('reservation.flight')}</dt>
                    <dd className="text-end font-mono font-medium text-ink">{confirmed.flightNumber}</dd>
                  </div>
                )}
                <div className="flex items-start justify-between gap-4 border-t border-line pt-3">
                  <dt className="font-semibold text-ink">{t('reservation.total')}</dt>
                  <dd className="text-end">
                    <span className="block font-mono text-lg font-bold text-brand-700">
                      {formatEur(confirmed.totalEstimated)}
                    </span>
                    <span className="block text-xs text-ink-muted">≈ {formatKmf(confirmed.totalEstimated)}</span>
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-4">
                  <dt className="text-ink-muted">{t('reservation.depositAtPickup')}</dt>
                  <dd className="font-mono font-medium text-ink">{confirmed.deposit > 0 ? formatEur(confirmed.deposit) : t('common.depositToConfirm')}</dd>
                </div>
              </dl>
            </div>

            <div className="flex flex-col gap-2.5">
              <a
                href={buildWhatsAppUrl(buildWhatsAppSummary(confirmed, ctx))}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                {t('reservation.confirmWhatsapp')}
              </a>
              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-line bg-surface-raised px-5 py-3 text-sm font-semibold text-ink transition hover:bg-surface-muted"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                {t('reservation.addCalendar')}
              </button>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-line bg-surface-raised px-5 py-3 text-sm font-semibold text-ink transition hover:bg-surface-muted"
              >
                <Copy className="h-4 w-4" aria-hidden="true" />
                {t('reservation.copy')}
              </button>
              <a
                href="#/reservations"
                onClick={onClose}
                className="mt-1 inline-flex items-center justify-center gap-2 rounded-xl bg-ink px-5 py-3 text-sm font-semibold text-white transition hover:bg-ink/90"
              >
                {t('reservation.viewBookings')}
              </a>
              <p className="mt-1 text-center text-[11px] leading-4 text-ink-muted">{t('reservation.noPayment')}</p>
            </div>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="overflow-y-auto" noValidate>
          <div className="grid gap-0 lg:grid-cols-[1fr_340px]">
            <div className="space-y-6 px-5 py-6 sm:px-7">
              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
                >
                  <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{error}</span>
                </div>
              )}

              <section>
                <h3 className="flex items-center gap-2 font-display text-sm font-bold uppercase tracking-[0.12em] text-ink">
                  <CalendarDays className="h-4 w-4 text-brand-600" aria-hidden="true" />
                  {t('reservation.sectionDates')}
                </h3>
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <label className="flex flex-col gap-1.5">
                    <span className="text-xs font-semibold text-ink-muted">{t('reservation.start')}</span>
                    <input
                      type="date"
                      min={todayIso()}
                      value={startDate}
                      onChange={(event) => {
                        const next = event.target.value;
                        setStartDate(next);
                        if (next && endDate <= next) setEndDate(addDays(next, 1));
                      }}
                      className="w-full rounded-xl border border-line bg-surface-raised px-3 py-2.5 font-mono text-sm text-ink outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-gold/10"
                    />
                  </label>
                  <label className="flex flex-col gap-1.5">
                    <span className="text-xs font-semibold text-ink-muted">{t('reservation.end')}</span>
                    <input
                      type="date"
                      min={startDate || todayIso()}
                      value={endDate}
                      onChange={(event) => setEndDate(event.target.value)}
                      className="w-full rounded-xl border border-line bg-surface-raised px-3 py-2.5 font-mono text-sm text-ink outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-gold/10"
                    />
                  </label>
                  <label className="flex flex-col gap-1.5">
                    <span className="text-xs font-semibold text-ink-muted">{t('reservation.duration')}</span>
                    <span className="flex h-[42px] items-center rounded-xl border border-line bg-surface-muted px-3 font-mono text-sm font-bold text-ink">
                      {tp('common.dayCount', days)}
                    </span>
                  </label>
                </div>

                <label className="mt-3 flex flex-col gap-1.5">
                  <span className="text-xs font-semibold text-ink-muted">{t('reservation.location')}</span>
                  <select
                    value={locationId}
                    onChange={(event) => setLocationId(event.target.value as PickupLocationId)}
                    className="w-full rounded-xl border border-line bg-surface-raised px-3 py-2.5 text-sm text-ink outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-gold/10"
                  >
                    {pickups.map((location) => (
                      <option key={location.id} value={location.id}>
                        {location.label}
                        {location.deliveryFee > 0 ? ` (+${location.deliveryFee} €)` : ''}
                      </option>
                    ))}
                  </select>
                  <span className="text-[11px] leading-4 text-ink-muted">{selectedLocation.details}</span>
                </label>

                {rawVehicle.driverOptionAvailable && (
                  <label className="mt-3 flex cursor-pointer items-start gap-3 rounded-xl border border-line bg-surface-muted/60 p-3.5">
                    <input
                      type="checkbox"
                      disabled={Boolean(rawVehicle.driverRequired)}
                      checked={driverActive}
                      onChange={(event) => setWithDriver(event.target.checked)}
                      className="mt-0.5 h-4 w-4 rounded border-line text-brand-600 focus:ring-gold"
                    />
                    <span className="text-sm leading-5 text-ink">
                      <span className="font-semibold">
                        {rawVehicle.driverRequired ? t('common.driverIncluded') : t('common.driverAdd')}
                      </span>
                      <span className="block text-xs text-ink-muted">
                        {t('reservation.driverHelp', { price: rawVehicle.driverPricePerDay })}
                      </span>
                    </span>
                  </label>
                )}
              </section>

              <section>
                <h3 className="flex items-center gap-2 font-display text-sm font-bold uppercase tracking-[0.12em] text-ink">
                  <User className="h-4 w-4 text-brand-600" aria-hidden="true" />
                  {t('reservation.sectionContact')}
                </h3>
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label className="flex flex-col gap-1.5">
                    <span className="text-xs font-semibold text-ink-muted">{t('reservation.name')}</span>
                    <input
                      type="text"
                      autoComplete="name"
                      value={customerName}
                      onChange={(event) => setCustomerName(event.target.value)}
                      placeholder={t('reservation.namePlaceholder')}
                      className="w-full rounded-xl border border-line bg-surface-raised px-3 py-2.5 text-sm text-ink outline-none transition placeholder:text-ink-muted/50 focus:border-brand-500 focus:ring-4 focus:ring-gold/10"
                    />
                  </label>
                  <label className="flex flex-col gap-1.5">
                    <span className="text-xs font-semibold text-ink-muted">{t('reservation.phone')}</span>
                    <input
                      type="tel"
                      autoComplete="tel"
                      inputMode="tel"
                      value={customerPhone}
                      onChange={(event) => setCustomerPhone(event.target.value)}
                      placeholder={t('reservation.phonePlaceholder')}
                      className="w-full rounded-xl border border-line bg-surface-raised px-3 py-2.5 font-mono text-sm text-ink outline-none transition placeholder:text-ink-muted/50 focus:border-brand-500 focus:ring-4 focus:ring-gold/10"
                    />
                  </label>
                  <label className="flex flex-col gap-1.5">
                    <span className="text-xs font-semibold text-ink-muted">
                      {t('reservation.email')} <span className="font-normal">{t('reservation.optional')}</span>
                    </span>
                    <input
                      type="email"
                      autoComplete="email"
                      value={customerEmail}
                      onChange={(event) => setCustomerEmail(event.target.value)}
                      placeholder={t('reservation.emailPlaceholder')}
                      className="w-full rounded-xl border border-line bg-surface-raised px-3 py-2.5 text-sm text-ink outline-none transition placeholder:text-ink-muted/50 focus:border-brand-500 focus:ring-4 focus:ring-gold/10"
                    />
                  </label>
                  <label className="flex flex-col gap-1.5">
                    <span className="text-xs font-semibold text-ink-muted">
                      {t('reservation.flightNumber')} <span className="font-normal">{t('reservation.ifHahaya')}</span>
                    </span>
                    <input
                      type="text"
                      value={flightNumber}
                      onChange={(event) => setFlightNumber(event.target.value)}
                      placeholder={t('reservation.flightPlaceholder')}
                      className="w-full rounded-xl border border-line bg-surface-raised px-3 py-2.5 font-mono text-sm text-ink outline-none transition placeholder:text-ink-muted/50 focus:border-brand-500 focus:ring-4 focus:ring-gold/10"
                    />
                  </label>
                </div>

                <label className="mt-3 flex flex-col gap-1.5">
                  <span className="text-xs font-semibold text-ink-muted">
                    {t('reservation.notes')} <span className="font-normal">{t('reservation.notesHint')}</span>
                  </span>
                  <textarea
                    rows={3}
                    maxLength={600}
                    value={notes}
                    onChange={(event) => setNotes(event.target.value)}
                    className="w-full resize-none rounded-xl border border-line bg-surface-raised px-3 py-2.5 text-sm text-ink outline-none transition placeholder:text-ink-muted/50 focus:border-brand-500 focus:ring-4 focus:ring-gold/10"
                    placeholder={t('reservation.notesPlaceholder')}
                  />
                </label>
              </section>

              <label className="flex cursor-pointer items-start gap-3 text-sm leading-5 text-ink-muted">
                <input
                  type="checkbox"
                  checked={termsAccepted}
                  onChange={(event) => setTermsAccepted(event.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-line text-brand-600 focus:ring-gold"
                />
                <span>
                  {t('reservation.termsPrefix')}{' '}
                  <a
                    href="#/mentions-legales"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-brand-700 underline decoration-brand-300 underline-offset-2"
                  >
                    {t('reservation.termsLink')}
                  </a>{' '}
                  {t('reservation.termsSuffix')}
                </span>
              </label>
            </div>

            <aside className="border-t border-line bg-surface-muted/50 p-5 lg:border-s lg:border-t-0">
              <div className="overflow-hidden rounded-2xl border border-line bg-surface-raised shadow-sm">
                <div className="relative aspect-[16/10] bg-surface-muted">
                  <VehicleVisual vehicle={vehicle} sizes="340px" />
                </div>
                <div className="p-4">
                  <h3 className="font-display text-base font-bold text-ink">{vehicle.name}</h3>
                  <p className="mt-0.5 text-xs text-ink-muted">{vehicle.categoryLabel}</p>

                  <dl className="mt-4 space-y-2 text-sm">
                    <div className="flex items-center justify-between gap-2">
                      <dt className="text-ink-muted">{formatDateRange(startDate, endDate)}</dt>
                      <dd className="font-mono font-semibold text-ink">
                        {days} {t('common.daysUnit')}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <dt className="text-ink-muted">
                        {t('reservation.summaryVehicleDays', { price: quote.effectiveDaily, days })}
                      </dt>
                      <dd className="font-mono font-semibold text-ink">{formatEur(quote.vehicleTotal)}</dd>
                    </div>
                    {quote.driverTotal > 0 && (
                      <div className="flex items-center justify-between gap-2">
                        <dt className="text-ink-muted">{t('common.driver')}</dt>
                        <dd className="font-mono font-semibold text-ink">{formatEur(quote.driverTotal)}</dd>
                      </div>
                    )}
                    <div className="flex items-center justify-between gap-2">
                      <dt className="text-ink-muted">{t('reservation.summaryDelivery')}</dt>
                      <dd className="font-mono font-semibold text-emerald-700">
                        {quote.deliveryFee === 0 ? t('reservation.deliveryFree') : formatEur(quote.deliveryFee)}
                      </dd>
                    </div>
                  </dl>

                  <div className="mt-4 border-t border-line pt-4">
                    <div className="flex items-end justify-between gap-2">
                      <span className="text-xs font-semibold text-ink-muted">{t('common.total')}</span>
                      <span className="text-end">
                        <span className="block font-mono text-xl font-bold text-brand-700">
                          {formatEur(quote.total)}
                        </span>
                        <span className="block text-[11px] text-ink-muted">≈ {formatKmf(quote.total)}</span>
                      </span>
                    </div>
                    <p className="mt-3 rounded-lg bg-surface-muted px-3 py-2 text-[11px] leading-4 text-ink-muted">
                      <ShieldCheck className="me-1 inline h-3 w-3 text-emerald-600" aria-hidden="true" />
                      {quote.deposit > 0 ? t('reservation.summaryDeposit', { amount: formatEur(quote.deposit) }) : t('common.depositToConfirm')}
                    </p>
                  </div>

                  <button
                    type="submit"
                    className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2"
                  >
                    {t('reservation.submit')}
                  </button>
                  <p className="mt-2 text-center text-[11px] leading-4 text-ink-muted">
                    {t('reservation.submitNote', { hours })}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex items-start gap-2 rounded-xl border border-brand-100 bg-brand-50 p-3 text-[11px] leading-4 text-brand-900">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>
                  {selectedLocation.label}
                  <span className="block text-brand-800/70">{selectedLocation.details}</span>
                </span>
              </div>
            </aside>
          </div>
        </form>
      )}
    </Modal>
  );
}
