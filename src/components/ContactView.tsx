import { FormEvent, useState } from 'react';
import {
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Info,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from 'lucide-react';
import { siteConfig, whatsappLink } from '../config/site';
import { useI18n } from '../i18n';
import { localizedPickups } from '../i18n/fleet';
import { isValidEmail, isValidPhone } from '../lib/validation';
import { ContactInquiry } from '../types';
import { useToast } from './ui/ToastProvider';

interface ContactViewProps {
  inquiries: ContactInquiry[];
  onSubmitInquiry: (inquiry: Omit<ContactInquiry, 'id' | 'createdAt'>) => void;
}

const SUBJECT_KEYS = [
  'subject.availability',
  'subject.longTerm',
  'subject.airport',
  'subject.karthala',
  'subject.other',
] as const;

export function ContactView({ inquiries, onSubmitInquiry }: ContactViewProps) {
  const { notify } = useToast();
  const { t, lang, formatDateShort } = useI18n();
  const subjects = SUBJECT_KEYS.map((key) => ({ key, label: t(key) }));
  const pickups = localizedPickups(lang);

  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [subjectKey, setSubjectKey] = useState<string>(SUBJECT_KEYS[0]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [lastMessage, setLastMessage] = useState('');
  const [lastSubject, setLastSubject] = useState('');

  const subjectLabel = subjects.find((s) => s.key === subjectKey)?.label ?? '';
  const hours = t('site.hours');
  const address = t('site.address');

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (name.trim().length < 2) {
      setError(t('contact.errorName'));
      return;
    }
    const contactValue = contact.trim();
    const contactIsEmail = contactValue.includes('@');
    const contactIsValid = contactIsEmail ? isValidEmail(contactValue) : isValidPhone(contactValue);
    if (!contactIsValid) {
      setError(t('contact.errorContact'));
      return;
    }
    if (message.trim().length < 10) {
      setError(t('contact.errorMessage'));
      return;
    }

    setError('');
    const composed = [
      t('contact.greeting', { name: siteConfig.name }),
      '',
      t('contact.composedName', { name: name.trim() }),
      t('contact.composedContact', { contact: contactValue }),
      t('contact.composedSubject', { subject: subjectLabel }),
      '',
      message.trim(),
    ].join('\n');

    onSubmitInquiry({
      name: name.trim(),
      contact: contactValue,
      subject: subjectLabel,
      message: message.trim(),
    });
    setLastMessage(composed);
    setLastSubject(subjectLabel);
    notify({ tone: 'success', title: t('contact.toastTitle'), description: t('contact.toastDesc') });
    setName('');
    setContact('');
    setSubjectKey(SUBJECT_KEYS[0]);
    setMessage('');
  };

  const mailtoUrl = `mailto:${siteConfig.email}?subject=${encodeURIComponent(
    t('contact.mailSubject', { subject: lastSubject })
  )}&body=${encodeURIComponent(lastMessage)}`;

  return (
    <section className="mx-auto max-w-[1240px] px-4 pb-16 pt-10 sm:px-6 lg:px-8 lg:pb-20">
      <div className="max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-700">
          {t('contact.eyebrow')}
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl lg:text-5xl">
          {t('contact.title')}
        </h1>
        <p className="mt-3 text-base leading-7 text-ink-muted">{t('contact.sub')}</p>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-12 lg:items-start">
        <div className="space-y-4 lg:col-span-5">
          <div className="rounded-2xl border border-line bg-surface-raised p-5 shadow-card">
            <h2 className="font-display text-lg font-bold text-ink">{t('contact.local')}</h2>
            <ul className="mt-4 space-y-3.5 text-sm">
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" aria-hidden="true" />
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-ink-muted">
                    {t('contact.agency')}
                  </p>
                  <p className="mt-0.5 text-ink">{address}</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" aria-hidden="true" />
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-ink-muted">
                    {t('contact.phoneWhatsapp')}
                  </p>
                  <a
                    href={`tel:${siteConfig.phoneE164}`}
                    className="mt-0.5 block font-mono font-bold text-ink transition hover:text-brand-700"
                  >
                    {siteConfig.phoneDisplay}
                  </a>
                </div>
              </li>
              {siteConfig.email && (
                <li className="flex items-start gap-3">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" aria-hidden="true" />
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-ink-muted">
                      {t('common.email')}
                    </p>
                    <a
                      href={`mailto:${siteConfig.email}`}
                      className="mt-0.5 block text-ink transition hover:text-brand-700"
                    >
                      {siteConfig.email}
                    </a>
                  </div>
                </li>
              )}
              <li className="flex items-start gap-3">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" aria-hidden="true" />
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-ink-muted">
                    {t('common.hours')}
                  </p>
                  <p className="mt-0.5 text-ink">{hours}</p>
                </div>
              </li>
            </ul>

            <a
              href={whatsappLink(t('whatsapp.default'))}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              {t('contact.openWhatsapp', { phone: siteConfig.phoneDisplay })}
            </a>

            <a
              href={siteConfig.mapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2.5 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-line bg-surface-raised px-5 py-3 text-sm font-semibold text-ink transition hover:bg-surface-muted"
            >
              <MapPin className="h-4 w-4 text-brand-600" aria-hidden="true" />
              {t('contact.map')}
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>

          <div className="rounded-2xl border border-line bg-surface-muted/60 p-5">
            <h2 className="font-display text-base font-bold text-ink">{t('contact.pickups')}</h2>
            <ul className="mt-3 space-y-2.5">
              {pickups.map((location) => (
                <li key={location.id} className="text-sm">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-ink">{location.label}</span>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        location.deliveryFee === 0
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-brand-50 text-brand-700'
                      }`}
                    >
                      {location.deliveryFee === 0
                        ? t('contact.pickupFree')
                        : t('contact.pickupFee', { fee: location.deliveryFee })}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs leading-5 text-ink-muted">{location.details}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="lg:col-span-7">
          <form
            onSubmit={handleSubmit}
            className="rounded-2xl border border-line bg-surface-raised p-6 shadow-card sm:p-7"
            noValidate
          >
            <h2 className="font-display text-xl font-bold text-ink">{t('contact.formTitle')}</h2>
            <p className="mt-1 text-sm text-ink-muted">{t('contact.formSub')}</p>

            {error && (
              <div
                role="alert"
                className="mt-4 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
              >
                <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-ink-muted">{t('contact.name')}</span>
                <input
                  type="text"
                  autoComplete="name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder={t('contact.namePlaceholder')}
                  className="w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm text-ink outline-none transition placeholder:text-ink-muted/50 focus:border-brand-500 focus:ring-4 focus:ring-gold/10"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-ink-muted">{t('contact.contact')}</span>
                <input
                  type="text"
                  autoComplete="tel"
                  value={contact}
                  onChange={(event) => setContact(event.target.value)}
                  placeholder={t('contact.contactPlaceholder')}
                  className="w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 font-mono text-sm text-ink outline-none transition placeholder:text-ink-muted/50 focus:border-brand-500 focus:ring-4 focus:ring-gold/10"
                />
              </label>
            </div>

            <label className="mt-4 flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-ink-muted">{t('contact.subject')}</span>
              <select
                value={subjectKey}
                onChange={(event) => setSubjectKey(event.target.value)}
                className="w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm text-ink outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-gold/10"
              >
                {subjects.map((item) => (
                  <option key={item.key} value={item.key}>
                    {item.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="mt-4 flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-ink-muted">{t('contact.message')}</span>
              <textarea
                rows={5}
                maxLength={1000}
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                placeholder={t('contact.messagePlaceholder')}
                className="w-full resize-y rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm text-ink outline-none transition placeholder:text-ink-muted/50 focus:border-brand-500 focus:ring-4 focus:ring-gold/10"
              />
            </label>

            <div className="mt-5 flex flex-col-reverse items-stretch gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-[11px] leading-4 text-ink-muted">{t('contact.privacy')}</p>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                {t('contact.prepare')}
              </button>
            </div>
          </form>

          {lastMessage && (
            <div role="status" className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
              <h3 className="flex items-center gap-2 font-display text-base font-bold text-emerald-950">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                {t('contact.readyTitle')}
              </h3>
              <p className="mt-1 text-xs leading-5 text-emerald-900/80">{t('contact.readyText')}</p>
              <pre className="mt-3 max-h-48 overflow-auto whitespace-pre-wrap rounded-xl border border-emerald-200 bg-surface-raised px-3.5 py-3 font-body text-xs leading-5 text-ink">
                {lastMessage}
              </pre>
              <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                <a
                  href={whatsappLink(lastMessage)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  {t('contact.sendWhatsapp')}
                </a>
                {siteConfig.email && (
                <a
                  href={mailtoUrl}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-emerald-300 bg-surface-raised px-4 py-2.5 text-sm font-semibold text-emerald-900 transition hover:bg-emerald-100"
                >
                  <Mail className="h-4 w-4" aria-hidden="true" />
                  {t('contact.sendEmail')}
                </a>
                )}
              </div>
            </div>
          )}

          {inquiries.length > 0 && (
            <div className="mt-5 rounded-2xl border border-line bg-surface-muted/60 p-5">
              <h3 className="flex items-center gap-2 font-display text-base font-bold text-ink">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                {t('contact.prepared')}
              </h3>
              <ul className="mt-3 divide-y divide-line">
                {inquiries.slice(0, 5).map((inquiry) => (
                  <li key={inquiry.id} className="flex items-start justify-between gap-3 py-2.5">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-ink">{inquiry.subject}</p>
                      <p className="truncate text-xs text-ink-muted">
                        {inquiry.name} · {inquiry.contact}
                      </p>
                    </div>
                    <span className="shrink-0 text-[11px] text-ink-muted">
                      {formatDateShort(inquiry.createdAt.slice(0, 10))}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
