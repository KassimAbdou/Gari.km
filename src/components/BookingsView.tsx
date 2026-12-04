import { useMemo, useState } from 'react';
import {
  CalendarDays,
  CalendarPlus,
  CheckCircle2,
  Copy,
  Download,
  FileText,
  MessageCircle,
  RefreshCcw,
  ShieldCheck,
  Trash2,
  XCircle,
} from 'lucide-react';
import { siteConfig } from '../config/site';
import {
  BookingContext,
  buildFollowUpMessage,
  buildReservationSummaryText,
  buildWhatsAppUrl,
  copyText,
  downloadReservationIcs,
} from '../lib/booking';
import { formatKmf, formatEur } from '../lib/pricing';
import { routeToHash } from '../lib/router';
import { TranslationKey, useI18n } from '../i18n';
import { localizePickup } from '../i18n/fleet';
import { PICKUP_LOCATIONS } from '../data/fleetData';
import { Reservation, ReservationStatus } from '../types';
import { useToast } from './ui/ToastProvider';

interface BookingsViewProps {
  reservations: Reservation[];
  onDeleteReservation: (reference: string) => void;
  onUpdateStatus: (reference: string, status: ReservationStatus) => void;
}

type StatusFilter = ReservationStatus | 'all';

const STATUS_STYLES: Record<ReservationStatus, string> = {
  pending: 'bg-amber-50 text-amber-800 ring-amber-200',
  confirmed: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
  cancelled: 'bg-surface-muted text-ink-muted ring-line',
};

const STATUS_KEY: Record<ReservationStatus, 'bookings.statusPending' | 'bookings.statusConfirmed' | 'bookings.statusCancelled'> = {
  pending: 'bookings.statusPending',
  confirmed: 'bookings.statusConfirmed',
  cancelled: 'bookings.statusCancelled',
};

const FILTERS: { id: StatusFilter; key: TranslationKey }[] = [
  { id: 'all', key: 'bookings.filterAll' },
  { id: 'pending', key: 'bookings.filterPending' },
  { id: 'confirmed', key: 'bookings.filterConfirmed' },
  { id: 'cancelled', key: 'bookings.filterCancelled' },
];

export function BookingsView({
  reservations,
  onDeleteReservation,
  onUpdateStatus,
}: BookingsViewProps) {
  const { notify } = useToast();
  const { t, lang, intlLocale, formatDateRange, formatDateLong } = useI18n();
  const [filter, setFilter] = useState<StatusFilter>('all');

  const ctx: BookingContext = useMemo(
    () => ({ t, lang, intlLocale }),
    [t, lang, intlLocale]
  );

  const filtered = useMemo(
    () =>
      filter === 'all'
        ? reservations
        : reservations.filter((reservation) => reservation.status === filter),
    [filter, reservations]
  );

  const pendingCount = reservations.filter((item) => item.status === 'pending').length;
  const confirmedCount = reservations.filter((item) => item.status === 'confirmed').length;

  const pickupLabel = (reservation: Reservation): string => {
    const location = PICKUP_LOCATIONS.find((item) => item.id === reservation.locationId);
    return location ? localizePickup(location, lang).label : reservation.locationLabel;
  };

  const handleCopy = async (reservation: Reservation) => {
    const copied = await copyText(buildReservationSummaryText(reservation, ctx));
    notify({
      tone: copied ? 'success' : 'error',
      title: copied ? t('bookings.toastCopied') : t('bookings.toastCopyFailedTitle'),
      description: copied ? t('bookings.toastCopyDesc') : t('bookings.toastCopyFailedDesc'),
    });
  };

  const handleDownload = (reservation: Reservation) => {
    downloadReservationIcs(reservation, ctx);
    notify({ tone: 'success', title: t('bookings.toastCalendar'), description: t('bookings.toastCalendarDesc') });
  };

  const handleDelete = (reservation: Reservation) => {
    if (window.confirm(t('bookings.deleteConfirm', { reference: reservation.reference }))) {
      onDeleteReservation(reservation.reference);
      notify({ tone: 'info', title: t('bookings.toastDeleted'), description: reservation.reference });
    }
  };

  return (
    <section className="mx-auto max-w-[1000px] px-4 pb-16 pt-10 sm:px-6 lg:px-8 lg:pb-20">
      <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-700">{t('bookings.eyebrow')}</p>
      <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl lg:text-5xl">
        {t('bookings.title')}
      </h1>
      <p className="mt-3 max-w-2xl text-base leading-7 text-ink-muted">{t('bookings.sub')}</p>

      <div className="mt-6 grid grid-cols-3 gap-3">
        {[
          { value: reservations.length, label: t('bookings.statTotal') },
          { value: pendingCount, label: t('bookings.statPending') },
          { value: confirmedCount, label: t('bookings.statConfirmed') },
        ].map((stat) => (
          <div key={stat.label} className="rounded-2xl border border-line bg-surface-raised px-4 py-3">
            <p className="font-display text-2xl font-bold text-brand-700 tabular-nums">{stat.value}</p>
            <p className="mt-0.5 text-[11px] font-medium text-ink-muted">{stat.label}</p>
          </div>
        ))}
      </div>

      {reservations.length > 0 && (
        <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label={t('bookings.filtersAria')}>
          {FILTERS.map((item) => {
            const active = filter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(item.id)}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                  active
                    ? 'border-brand-600 bg-brand-600 text-white'
                    : 'border-line bg-surface-raised text-ink-muted hover:border-gold hover:text-ink'
                }`}
              >
                {t(item.key)}
              </button>
            );
          })}
        </div>
      )}

      {reservations.length === 0 ? (
        <div className="mt-8 flex flex-col items-center gap-4 rounded-3xl border border-dashed border-line bg-surface-raised px-6 py-16 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-50 text-brand-700">
            <CalendarPlus className="h-6 w-6" aria-hidden="true" />
          </span>
          <h2 className="font-display text-xl font-bold text-ink">{t('bookings.emptyTitle')}</h2>
          <p className="max-w-md text-sm leading-6 text-ink-muted">{t('bookings.emptyText')}</p>
          <a
            href={routeToHash({ name: 'fleet' })}
            className="mt-1 inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-700"
          >
            {t('bookings.explore')}
          </a>
        </div>
      ) : filtered.length === 0 ? (
        <p className="mt-8 rounded-2xl border border-line bg-surface-raised px-5 py-10 text-center text-sm text-ink-muted">
          {t('bookings.noMatch')}
        </p>
      ) : (
        <div className="mt-6 space-y-4">
          {filtered.map((reservation) => (
            <article
              key={reservation.reference}
              className="overflow-hidden rounded-2xl border border-line bg-surface-raised shadow-card"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-surface-muted/50 px-5 py-3.5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="font-mono text-sm font-bold text-brand-700">{reservation.reference}</span>
                  <span className="font-display text-base font-bold text-ink">{reservation.vehicleName}</span>
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold ring-1 ${STATUS_STYLES[reservation.status]}`}
                  >
                    {reservation.status === 'confirmed' && <CheckCircle2 className="h-3 w-3" aria-hidden="true" />}
                    {reservation.status === 'pending' && <RefreshCcw className="h-3 w-3" aria-hidden="true" />}
                    {reservation.status === 'cancelled' && <XCircle className="h-3 w-3" aria-hidden="true" />}
                    {t(STATUS_KEY[reservation.status])}
                  </span>
                </div>
                <span className="font-mono text-lg font-bold text-ink tabular-nums">
                  {formatEur(reservation.totalEstimated)}
                </span>
              </div>

              <div className="grid gap-5 px-5 py-5 sm:grid-cols-[1fr_auto]">
                <div>
                  <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
                    <div>
                      <dt className="text-[11px] font-semibold uppercase tracking-[0.1em] text-ink-muted">
                        {t('bookings.period')}
                      </dt>
                      <dd className="mt-0.5 font-medium text-ink">
                        {formatDateRange(reservation.startDate, reservation.endDate)} · {reservation.days}{' '}
                        {t('common.daysUnit')}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[11px] font-semibold uppercase tracking-[0.1em] text-ink-muted">
                        {t('bookings.pickup')}
                      </dt>
                      <dd className="mt-0.5 font-medium text-ink">{pickupLabel(reservation)}</dd>
                    </div>
                    <div>
                      <dt className="text-[11px] font-semibold uppercase tracking-[0.1em] text-ink-muted">
                        {t('bookings.driver')}
                      </dt>
                      <dd className="mt-0.5 font-medium text-ink">
                        {reservation.withDriver ? t('bookings.withDriver') : t('bookings.withoutDriver')}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[11px] font-semibold uppercase tracking-[0.1em] text-ink-muted">
                        {t('bookings.deposit')}
                      </dt>
                      <dd className="mt-0.5 font-medium text-ink">
                        {reservation.deposit > 0 ? t('bookings.depositAtPickup', { amount: formatEur(reservation.deposit) }) : t('common.depositToConfirm')}
                      </dd>
                    </div>
                  </dl>
                  <p className="mt-3 text-xs text-ink-muted">
                    {t('bookings.client')}: {reservation.customerName} · {reservation.customerPhone}
                    {reservation.flightNumber ? ` · ${t('bookings.flight', { flight: reservation.flightNumber })}` : ''}
                  </p>
                  {reservation.notes && (
                    <p className="mt-1.5 rounded-lg bg-surface-muted px-3 py-2 text-xs leading-5 text-ink-muted">
                      {reservation.notes}
                    </p>
                  )}
                  <p className="mt-2 text-[11px] text-ink-muted/80">
                    {t('bookings.savedOn', {
                      date: formatDateLong(reservation.createdAt.slice(0, 10)),
                      total: formatKmf(reservation.totalEstimated),
                    })}
                  </p>
                </div>

                <div className="flex flex-col gap-2 sm:w-56">
                  <a
                    href={buildWhatsAppUrl(buildFollowUpMessage(reservation, ctx))}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    {t('bookings.follow')}
                  </a>
                  <button
                    type="button"
                    onClick={() => handleDownload(reservation)}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-line bg-surface-raised px-4 py-2.5 text-sm font-semibold text-ink transition hover:bg-surface-muted"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    {t('bookings.calendar')}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCopy(reservation)}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-line bg-surface-raised px-4 py-2.5 text-sm font-semibold text-ink transition hover:bg-surface-muted"
                  >
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    {t('bookings.copy')}
                  </button>

                  <div className="mt-1 flex items-center justify-between gap-2 border-t border-line pt-2">
                    {reservation.status !== 'cancelled' ? (
                      <button
                        type="button"
                        onClick={() => onUpdateStatus(reservation.reference, 'cancelled')}
                        className="text-xs font-semibold text-ink-muted transition hover:text-red-700"
                      >
                        {t('bookings.cancel')}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onUpdateStatus(reservation.reference, 'pending')}
                        className="text-xs font-semibold text-ink-muted transition hover:text-emerald-700"
                      >
                        {t('bookings.restore')}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleDelete(reservation)}
                      aria-label={t('bookings.deleteAria', { reference: reservation.reference })}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-ink-muted transition hover:text-red-700"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      {t('bookings.delete')}
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <div className="mt-8 flex flex-col gap-3 rounded-2xl border border-brand-100 bg-brand-50 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-brand-700" aria-hidden="true" />
          <p className="text-xs leading-5 text-brand-900">
            {t('bookings.localNote', { phone: siteConfig.phoneDisplay })}
          </p>
        </div>
        <a
          href={routeToHash({ name: 'contact' })}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-surface-raised px-4 py-2.5 text-sm font-semibold text-ink transition hover:bg-surface-muted"
        >
          <FileText className="h-4 w-4 text-brand-600" aria-hidden="true" />
          {t('bookings.contact')}
        </a>
      </div>

      <p className="mt-4 flex items-center gap-2 text-[11px] text-ink-muted">
        <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
        {t('bookings.datesNote')}
      </p>
    </section>
  );
}
