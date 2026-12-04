import { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Clock,
  Compass,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Users,
  Wrench,
} from 'lucide-react';
import { siteConfig, whatsappLink } from '../config/site';
import { HERO_IMAGE_URL } from '../data/fleetData';
import { useI18n } from '../i18n';
import { routeToHash } from '../lib/router';
import { Reveal } from './ui/Reveal';

const VALUES = [
  { icon: Wrench, titleKey: 'about.value1Title', textKey: 'about.value1Text' },
  { icon: ShieldCheck, titleKey: 'about.value2Title', textKey: 'about.value2Text' },
  { icon: Compass, titleKey: 'about.value3Title', textKey: 'about.value3Text' },
] as const;

const FAQ_ITEMS = [
  { qKey: 'about.faq1q', aKey: 'about.faq1a' },
  { qKey: 'about.faq2q', aKey: 'about.faq2a' },
  { qKey: 'about.faq3q', aKey: 'about.faq3a' },
  { qKey: 'about.faq4q', aKey: 'about.faq4a' },
  { qKey: 'about.faq5q', aKey: 'about.faq5a' },
] as const;

const STATS = [
  { value: '100 %', labelKey: 'about.stat1' },
  { value: '7j / 7', labelKey: 'about.stat2', valueKey: 'common.sevenDays' as const },
  { value: '< 30 min', labelKey: 'about.stat3', valueKey: 'common.replyUnder30' },
] as const;

export function AboutView() {
  const { t } = useI18n();
  const [openFaq, setOpenFaq] = useState(0);
  const hours = t('site.hours');
  const address = t('site.address');

  return (
    <>
      <section className="border-b border-line bg-[radial-gradient(circle_at_10%_0%,#F1F5F9_0%,transparent_42%)]">
        <div className="mx-auto grid max-w-[1240px] gap-10 px-4 pb-12 pt-12 sm:px-6 lg:grid-cols-12 lg:items-center lg:px-8 lg:pt-16">
          <div className="lg:col-span-7">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-700">
              {t('about.eyebrow')}
            </p>
            <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl lg:text-5xl">
              {t('about.title')}
            </h1>
            <p className="mt-4 text-base leading-7 text-ink-muted">{t('about.p1')}</p>
            <p className="mt-3 text-sm leading-7 text-ink-muted">{t('about.p2')}</p>

            <dl className="mt-7 grid grid-cols-3 gap-4 border-t border-line pt-6">
              {STATS.map((stat) => (
                <div key={stat.labelKey}>
                  <dt className="sr-only">{t(stat.labelKey)}</dt>
                  <dd>
                    <span className="block font-mono text-xl font-bold text-brand-700 sm:text-2xl">
                      {'valueKey' in stat && stat.valueKey ? t(stat.valueKey) : stat.value}
                    </span>
                    <span className="mt-1 block text-[11px] font-medium leading-4 text-ink-muted">
                      {t(stat.labelKey)}
                    </span>
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="lg:col-span-5">
            <div className="relative overflow-hidden rounded-3xl border border-line bg-surface-muted shadow-lift">
              <img
                src={HERO_IMAGE_URL}
                alt={t('about.imageAlt')}
                loading="lazy"
                className="aspect-[4/5] w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/60 via-transparent to-transparent" aria-hidden="true" />
              <div className="absolute inset-x-4 bottom-4 rounded-2xl border border-white/20 bg-white/10 p-4 text-white backdrop-blur-md">
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-white/70">
                  {t('about.imageEyebrow')}
                </p>
                <p className="mt-1 font-display text-base font-bold">{t('about.imageCaption')}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1240px] px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid gap-5 md:grid-cols-3">
          {VALUES.map((value, index) => {
            const Icon = value.icon;
            return (
              <Reveal key={value.titleKey} delay={index * 70}>
                <article className="h-full rounded-2xl border border-line bg-surface-raised p-6 shadow-card">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h2 className="mt-4 font-display text-lg font-bold text-ink">{t(value.titleKey)}</h2>
                  <p className="mt-2 text-sm leading-6 text-ink-muted">{t(value.textKey)}</p>
                </article>
              </Reveal>
            );
          })}
        </div>

        <Reveal className="mt-8">
          <div className="grid gap-6 rounded-3xl border border-line bg-surface-muted/60 p-6 sm:p-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-8">
              <h2 className="font-display text-2xl font-bold tracking-tight text-ink">
                {t('about.teamTitle')}
              </h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <p className="flex items-start gap-2.5 text-sm text-ink-muted">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" aria-hidden="true" />
                  {address}
                </p>
                <p className="flex items-start gap-2.5 text-sm text-ink-muted">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" aria-hidden="true" />
                  {hours} {t('about.hoursSuffix')}
                </p>
                <a
                  href={`tel:${siteConfig.phoneE164}`}
                  className="flex items-center gap-2.5 text-sm font-medium text-ink transition hover:text-brand-700"
                >
                  <Phone className="h-4 w-4 shrink-0 text-brand-600" aria-hidden="true" />
                  {siteConfig.phoneDisplay}
                </a>
                <a
                  href={siteConfig.mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2.5 text-sm font-medium text-ink transition hover:text-brand-700"
                >
                  <MapPin className="h-4 w-4 shrink-0 text-brand-600" aria-hidden="true" />
                  {t('common.route')}
                </a>
              </div>
            </div>
            <div className="flex flex-col gap-2 lg:col-span-4">
              <a
                href={routeToHash({ name: 'contact' })}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-700"
              >
                {t('about.contact')}
                <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
              </a>
              <a
                href={whatsappLink(t('whatsapp.default'))}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-line bg-surface-raised px-5 py-3 text-sm font-semibold text-ink transition hover:bg-surface-muted"
              >
                <MessageCircle className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                {t('common.whatsapp')}
              </a>
            </div>
          </div>
        </Reveal>
      </section>

      <section className="border-t border-line bg-surface-muted/50">
        <div className="mx-auto max-w-[900px] px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-brand-600" aria-hidden="true" />
            <h2 className="font-display text-2xl font-bold tracking-tight text-ink">
              {t('about.faqTitle')}
            </h2>
          </div>
          <div className="mt-5 overflow-hidden rounded-2xl border border-line bg-surface-raised">
            {FAQ_ITEMS.map((item, index) => {
              const isOpen = openFaq === index;
              return (
                <div key={item.qKey} className="border-b border-line last:border-b-0">
                  <h3>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaq(isOpen ? -1 : index)}
                      className="flex w-full items-center justify-between gap-4 px-5 py-4 text-start transition hover:bg-surface-muted/60"
                    >
                      <span className="text-sm font-semibold text-ink sm:text-base">
                        {t(item.qKey)}
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-brand-600 transition-transform ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  </h3>
                  {isOpen && (
                    <div className="px-5 pb-5 text-sm leading-6 text-ink-muted">{t(item.aKey)}</div>
                  )}
                </div>
              );
            })}
          </div>
          <p className="mt-4 flex items-start gap-2 text-xs leading-5 text-ink-muted">
            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" aria-hidden="true" />
            {t('about.faqOutro')}
          </p>
        </div>
      </section>
    </>
  );
}
