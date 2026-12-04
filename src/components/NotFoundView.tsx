import { ArrowLeft, Compass, MessageCircle } from 'lucide-react';
import { whatsappLink } from '../config/site';
import { useI18n } from '../i18n';
import { routeToHash } from '../lib/router';

export function NotFoundView() {
  const { t } = useI18n();
  return (
    <section className="mx-auto flex max-w-[900px] flex-col items-center px-4 py-20 text-center sm:px-6 lg:py-28">
      <p className="font-mono text-sm font-bold uppercase tracking-[0.2em] text-brand-700">
        {t('notFound.code')}
      </p>
      <h1 className="mt-3 font-display text-4xl font-bold tracking-tight text-ink sm:text-5xl">
        {t('notFound.title')}
      </h1>
      <p className="mt-3 max-w-md text-base leading-7 text-ink-muted">{t('notFound.text')}</p>
      <div className="mt-7 flex flex-col gap-2.5 sm:flex-row">
        <a
          href={routeToHash({ name: 'home' })}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-700"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {t('common.backHome')}
        </a>
        <a
          href={routeToHash({ name: 'fleet' })}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-line bg-surface-raised px-5 py-3 text-sm font-semibold text-ink transition hover:bg-surface-muted"
        >
          <Compass className="h-4 w-4 text-brand-600" aria-hidden="true" />
          {t('common.viewFleet')}
        </a>
      </div>
      <a
        href={whatsappLink(t('whatsapp.default'))}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 transition hover:text-emerald-800"
      >
        <MessageCircle className="h-4 w-4" aria-hidden="true" />
        {t('notFound.help')}
      </a>
    </section>
  );
}
