import {
  ArrowUpRight,
  CarFront,
  Clock,
  CreditCard,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import { siteConfig, whatsappLink } from '../config/site';
import { TranslationKey, useI18n } from '../i18n';
import { AppRoute, routeToHash } from '../lib/router';

const EXPLORE_LINKS: { key: TranslationKey; route: AppRoute }[] = [
  { key: 'common.home', route: { name: 'home' } },
  { key: 'footer.allFleet', route: { name: 'fleet' } },
  { key: 'footer.services', route: { name: 'services' } },
  { key: 'common.about', route: { name: 'about' } },
  { key: 'common.contact', route: { name: 'contact' } },
  { key: 'common.bookings', route: { name: 'bookings' } },
];

const FLEET_LINKS: { key: TranslationKey; category: string }[] = [
  { key: 'category.citadine', category: 'citadine' },
  { key: 'category.compacte', category: 'compacte' },
  { key: 'category.suv', category: 'suv' },
  { key: 'category.pickup', category: 'pickup' },
  { key: 'category.camion', category: 'camion' },
  { key: 'category.moto', category: 'moto' },
  { key: 'category.scooter', category: 'scooter' },
];

export function Footer() {
  const { t } = useI18n();
  const year = new Date().getFullYear();
  const hours = t('site.hours');
  const address = t('site.address');

  return (
    <footer className="border-t border-line bg-ink text-white">
      <div className="mx-auto max-w-[1240px] px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <a href={routeToHash({ name: 'home' })} className="inline-flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-500 text-white">
                <CarFront className="h-5 w-5" aria-hidden="true" />
              </span>
              <span>
                <span className="block font-display text-lg font-bold">{siteConfig.name}</span>
                <span className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-white/50">
                  {t('common.moroni')}
                </span>
              </span>
            </a>
            <p className="mt-5 max-w-sm text-sm leading-6 text-white/65">{t('footer.blurb')}</p>
            <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-white/75">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
              {t('footer.trust')}
            </div>
          </div>

          <div className="lg:col-span-2">
            <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-white/45">
              {t('footer.explore')}
            </h2>
            <ul className="mt-4 space-y-2.5">
              {EXPLORE_LINKS.map((link) => (
                <li key={link.key}>
                  <a
                    href={routeToHash(link.route)}
                    className="text-sm text-white/70 transition hover:text-white"
                  >
                    {t(link.key)}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-white/45">
              {t('footer.fleet')}
            </h2>
            <ul className="mt-4 space-y-2.5">
              {FLEET_LINKS.map((link) => (
                <li key={link.category}>
                  <a
                    href={`${routeToHash({ name: 'fleet' })}?cat=${link.category}`}
                    className="text-sm text-white/70 transition hover:text-white"
                  >
                    {t(link.key)}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-4">
            <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-white/45">
              {t('footer.agency')}
            </h2>
            <ul className="mt-4 space-y-3 text-sm">
              <li>
                <a
                  href={siteConfig.mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start gap-2.5 text-white/70 transition hover:text-white"
                >
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-300" aria-hidden="true" />
                  <span>{address}</span>
                </a>
              </li>
              <li>
                <a
                  href={`tel:${siteConfig.phoneE164}`}
                  className="flex items-center gap-2.5 text-white/70 transition hover:text-white"
                >
                  <Phone className="h-4 w-4 shrink-0 text-brand-300" aria-hidden="true" />
                  {siteConfig.phoneDisplay}
                </a>
              </li>
              {siteConfig.email && (
                <li>
                  <a
                    href={`mailto:${siteConfig.email}`}
                    className="flex items-center gap-2.5 text-white/70 transition hover:text-white"
                  >
                    <Mail className="h-4 w-4 shrink-0 text-brand-300" aria-hidden="true" />
                    {siteConfig.email}
                  </a>
                </li>
              )}
              <li className="flex items-center gap-2.5 text-white/70">
                <Clock className="h-4 w-4 shrink-0 text-brand-300" aria-hidden="true" />
                {hours}
              </li>
            </ul>

            <a
              href={whatsappLink(t('whatsapp.default'))}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              {t('footer.reply')}
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-white/10 pt-6 text-xs text-white/45 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-4">
            <span className="flex items-center gap-1.5">
              <CreditCard className="h-3.5 w-3.5" aria-hidden="true" />
              {t('footer.payments')}
            </span>
            <span className="hidden h-3 w-px bg-white/15 sm:block" aria-hidden="true" />
            <span>{t('footer.rights', { year, name: siteConfig.legalName })}</span>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <a href={routeToHash({ name: 'legal' })} className="transition hover:text-white">
              {t('footer.legal')}
            </a>
            <a
              href={`${routeToHash({ name: 'legal' })}?section=credits`}
              className="transition hover:text-white"
            >
              {t('footer.credits')}
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
