import { VEHICLE_BRANDS } from '../data/brands';
import { useI18n } from '../i18n';

/** Bandeau « marques proposées » — logos réels, usage indicatif. */
export function BrandsStrip() {
  const { t } = useI18n();
  return (
    <section className="border-y border-line bg-surface-raised" aria-label={t('brands.title')}>
      <div className="mx-auto max-w-[1240px] px-4 py-8 sm:px-6 lg:px-8">
        <p className="text-center text-xs font-bold uppercase tracking-[0.16em] text-ink-muted">
          {t('brands.title')}
        </p>
        <ul className="mt-5 flex flex-wrap items-center justify-center gap-x-8 gap-y-4">
          {VEHICLE_BRANDS.map((brand) => (
            <li key={brand.name} className="flex h-9 items-center">
              <img
                src={brand.logo}
                alt={brand.name}
                title={brand.name}
                loading="lazy"
                className="max-h-9 w-auto max-w-[120px] object-contain"
              />
            </li>
          ))}
        </ul>
        <p className="mt-4 text-center text-[11px] text-ink-muted">{t('brands.note')}</p>
      </div>
    </section>
  );
}
