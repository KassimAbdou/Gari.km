import { useEffect } from 'react';
import { ArrowLeft, Camera, ExternalLink, FileText, Lock, ShieldCheck, Wallet } from 'lucide-react';
import { siteConfig } from '../config/site';
import { IMAGE_CREDITS } from '../data/imageCredits';
import { useI18n } from '../i18n';
import { TranslationKey } from '../i18n';
import { routeToHash, AppRoute } from '../lib/router';

interface LegalViewProps {
  route: AppRoute;
}

const SECTIONS: {
  id: string;
  icon: typeof FileText;
  titleKey: TranslationKey;
  bodyKeys: TranslationKey[];
}[] = [
  {
    id: 'conditions',
    icon: FileText,
    titleKey: 'legal.conditionsTitle',
    bodyKeys: ['legal.conditionsB1', 'legal.conditionsB2', 'legal.conditionsB3'],
  },
  {
    id: 'caution',
    icon: Wallet,
    titleKey: 'legal.cautionTitle',
    bodyKeys: ['legal.cautionB1', 'legal.cautionB2'],
  },
  {
    id: 'annulation',
    icon: ShieldCheck,
    titleKey: 'legal.cancellationTitle',
    bodyKeys: ['legal.cancellationB1', 'legal.cancellationB2'],
  },
  {
    id: 'confidentialite',
    icon: Lock,
    titleKey: 'legal.privacyTitle',
    bodyKeys: ['legal.privacyB1', 'legal.privacyB2', 'legal.privacyB3'],
  },
];

const CREDITS_SECTION = { id: 'credits', titleKey: 'legal.creditsTitle' as TranslationKey };

export function LegalView({ route }: LegalViewProps) {
  const { t, intlLocale } = useI18n();

  useEffect(() => {
    if (route.query?.section === 'credits') {
      const timer = window.setTimeout(() => {
        document.getElementById('credits')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 120);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [route]);

  const updatedDate = new Date().toLocaleDateString(intlLocale, { month: 'long', year: 'numeric' });
  const bodyParams = { phone: siteConfig.phoneDisplay, email: siteConfig.email };

  return (
    <section className="mx-auto max-w-[900px] px-4 pb-16 pt-10 sm:px-6 lg:px-8 lg:pb-20">
      <a
        href={routeToHash({ name: 'home' })}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 transition hover:text-brand-800"
      >
        <ArrowLeft className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
        {t('legal.back')}
      </a>

      <p className="mt-5 text-xs font-bold uppercase tracking-[0.16em] text-brand-700">
        {t('legal.eyebrow')}
      </p>
      <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
        {t('legal.title')}
      </h1>
      <p className="mt-3 text-sm leading-6 text-ink-muted">
        {t('legal.updated', { date: updatedDate })}
      </p>

      <nav aria-label={t('legal.summaryAria')} className="mt-6 flex flex-wrap gap-2">
        {[...SECTIONS.map((s) => ({ id: s.id, titleKey: s.titleKey })), CREDITS_SECTION].map(
          (item) => (
            <a
              key={item.id}
              href={`${routeToHash({ name: 'legal' })}?section=${item.id}`}
              className="rounded-full border border-line bg-surface-raised px-3.5 py-1.5 text-xs font-semibold text-ink-muted transition hover:border-gold hover:text-ink"
            >
              {t(item.titleKey)}
            </a>
          )
        )}
      </nav>

      <div className="mt-8 space-y-4">
        {SECTIONS.map((section) => {
          const Icon = section.icon;
          return (
            <section
              key={section.id}
              id={section.id}
              className="scroll-mt-28 rounded-2xl border border-line bg-surface-raised p-5 shadow-card sm:p-6"
            >
              <h2 className="flex items-center gap-2 font-display text-lg font-bold text-ink">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                {t(section.titleKey)}
              </h2>
              <div className="mt-3 space-y-2.5 text-sm leading-6 text-ink-muted">
                {section.bodyKeys.map((key) => (
                  <p key={key}>{t(key, bodyParams)}</p>
                ))}
              </div>
            </section>
          );
        })}

        <section
          id="credits"
          className="scroll-mt-28 rounded-2xl border border-line bg-surface-raised p-5 shadow-card sm:p-6"
        >
          <h2 className="flex items-center gap-2 font-display text-lg font-bold text-ink">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
              <Camera className="h-4 w-4" aria-hidden="true" />
            </span>
            {t('legal.creditsTitle')}
          </h2>
          <p className="mt-3 text-sm leading-6 text-ink-muted">{t('legal.creditsText')}</p>
          <ul className="mt-4 divide-y divide-line">
            {IMAGE_CREDITS.map((credit) => (
              <li key={credit.slug} className="flex flex-wrap items-start justify-between gap-2 py-3">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-ink">{credit.file}</p>
                  <p className="mt-0.5 text-xs text-ink-muted">
                    © {credit.artist} ·{' '}
                    {credit.license === 'Domaine public' ? t('legal.licensePublicDomain') : credit.license}
                  </p>
                </div>
                <a
                  href={credit.source}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-brand-700 transition hover:text-brand-800"
                >
                  {t('legal.creditsSource')}
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs leading-5 text-ink-muted">
            {t('legal.publisher', {
              name: siteConfig.legalName,
              address: t('site.address'),
              phone: siteConfig.phoneDisplay,
              email: siteConfig.email,
            })}
          </p>
        </section>
      </div>
    </section>
  );
}
