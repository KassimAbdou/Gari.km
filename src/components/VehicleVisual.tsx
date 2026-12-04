import { useEffect, useState } from 'react';
import { CarFront } from 'lucide-react';
import { useI18n } from '../i18n';
import { Vehicle } from '../types';

interface VehicleVisualProps {
  vehicle?: Pick<Vehicle, 'name' | 'categoryLabel' | 'imageUrl' | 'imageAlt' | 'illustrationType'>;
  src?: string;
  alt?: string;
  className?: string;
  priority?: boolean;
  sizes?: string;
}

const BACKGROUND = '#F7F8FA';
const LINE = '#E2E8F0';
const INK = '#0B2545';
const BRAND = '#7F1D1D';
const ACCENT = '#450A0A';
const GLASS = '#E8F1F5';

function IllustrationSvg({ type }: { type: Vehicle['illustrationType'] }) {
  const { t } = useI18n();
  if (type === 'jimny') {
    return (
      <svg viewBox="0 0 320 180" className="h-full w-full" role="presentation" aria-hidden="true">
        <rect width="320" height="180" fill={BACKGROUND} />
        <path d="M24 138 H296" stroke={LINE} strokeWidth="2" />
        <g stroke={INK} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none">
          <path d="M68 118 L72 72 L106 68 L118 44 L212 44 L222 80 L254 84 L258 118 Z" fill="#FFFFFF" />
          <path d="M124 50 L160 50 L160 76 L116 76 Z" fill={GLASS} />
          <path d="M168 50 L206 50 L213 76 L168 76 Z" fill={GLASS} />
          <rect x="58" y="80" width="10" height="28" rx="2" fill={BRAND} stroke={BRAND} />
          <circle cx="104" cy="122" r="20" fill={INK} />
          <circle cx="104" cy="122" r="9" fill={BACKGROUND} />
          <circle cx="222" cy="122" r="20" fill={INK} />
          <circle cx="222" cy="122" r="9" fill={BACKGROUND} />
          <line x1="124" y1="122" x2="202" y2="122" stroke={BRAND} strokeWidth="3" />
        </g>
        <text x="20" y="28" fill={INK} fontSize="11" fontFamily="Space Mono, monospace" fontWeight="700">
          {t('visual.jimny')}
        </text>
      </svg>
    );
  }

  if (type === 'hilux') {
    return (
      <svg viewBox="0 0 320 180" className="h-full w-full" role="presentation" aria-hidden="true">
        <rect width="320" height="180" fill={BACKGROUND} />
        <path d="M20 138 H300" stroke={LINE} strokeWidth="2" />
        <g stroke={INK} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none">
          <path d="M44 118 L48 82 L120 82 L120 48 L194 48 L224 78 L272 86 L274 118 Z" fill="#FFFFFF" />
          <path d="M128 54 L160 54 L160 78 L128 78 Z" fill={GLASS} />
          <path d="M168 54 L190 54 L214 78 L168 78 Z" fill={GLASS} />
          <line x1="54" y1="82" x2="54" y2="66" stroke={BRAND} strokeWidth="2.5" />
          <line x1="120" y1="66" x2="54" y2="66" stroke={BRAND} strokeWidth="2.5" />
          <circle cx="94" cy="122" r="20" fill={INK} />
          <circle cx="94" cy="122" r="9" fill={BACKGROUND} />
          <circle cx="234" cy="122" r="20" fill={INK} />
          <circle cx="234" cy="122" r="9" fill={BACKGROUND} />
          <line x1="114" y1="122" x2="214" y2="122" stroke={ACCENT} strokeWidth="3" />
        </g>
        <text x="20" y="28" fill={INK} fontSize="11" fontFamily="Space Mono, monospace" fontWeight="700">
          {t('visual.hilux')}
        </text>
      </svg>
    );
  }

  if (type === 'clio') {
    return (
      <svg viewBox="0 0 320 180" className="h-full w-full" role="presentation" aria-hidden="true">
        <rect width="320" height="180" fill={BACKGROUND} />
        <path d="M24 138 H296" stroke={LINE} strokeWidth="2" />
        <g stroke={INK} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none">
          <path d="M52 118 L58 84 L98 54 L182 54 L224 84 L264 90 L268 118 Z" fill="#FFFFFF" />
          <path d="M104 60 L144 60 L144 82 L88 82 Z" fill={GLASS} />
          <path d="M152 60 L178 60 L212 82 L152 82 Z" fill={GLASS} />
          <circle cx="98" cy="122" r="18" fill={INK} />
          <circle cx="98" cy="122" r="8" fill={BACKGROUND} />
          <circle cx="224" cy="122" r="18" fill={INK} />
          <circle cx="224" cy="122" r="8" fill={BACKGROUND} />
          <path d="M254 96 H266" stroke={BRAND} strokeWidth="3" />
        </g>
        <text x="20" y="28" fill={INK} fontSize="11" fontFamily="Space Mono, monospace" fontWeight="700">
          {t('visual.clio')}
        </text>
      </svg>
    );
  }

  if (type === 'moto') {
    return (
      <svg viewBox="0 0 320 180" className="h-full w-full" role="presentation" aria-hidden="true">
        <rect width="320" height="180" fill={BACKGROUND} />
        <path d="M24 138 H296" stroke={LINE} strokeWidth="2" />
        <g stroke={INK} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none">
          <circle cx="92" cy="122" r="22" fill={BACKGROUND} />
          <circle cx="228" cy="122" r="22" fill={BACKGROUND} />
          <path d="M92 122 L120 122 L136 96 L172 88 L188 104 L210 112 L228 122" />
          <path d="M120 122 L138 122" />
          <path d="M136 96 L150 78 L190 78 L206 96" fill="#FFFFFF" />
          <path d="M150 78 L152 96 L190 96 L190 78 Z" fill={GLASS} />
          <path d="M190 78 L206 96 L206 100 L190 100 Z" fill={GLASS} />
          <path d="M188 104 L206 100 L228 122" />
          <path d="M138 96 L118 96 L110 110" stroke={BRAND} strokeWidth="3" />
          <circle cx="92" cy="122" r="7" fill={INK} stroke="none" />
          <circle cx="228" cy="122" r="7" fill={INK} stroke="none" />
          <line x1="152" y1="78" x2="150" y2="58" stroke={BRAND} strokeWidth="3" />
          <line x1="150" y1="58" x2="120" y2="66" stroke={BRAND} strokeWidth="3" />
        </g>
        <text x="20" y="28" fill={INK} fontSize="11" fontFamily="Space Mono, monospace" fontWeight="700">
          {t('visual.moto')}
        </text>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 320 180" className="h-full w-full" role="presentation" aria-hidden="true">
      <rect width="320" height="180" fill={BACKGROUND} />
      <path d="M24 138 H296" stroke={LINE} strokeWidth="2" />
      <g stroke={INK} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none">
        <circle cx="96" cy="120" r="19" fill={INK} />
        <circle cx="96" cy="120" r="8" fill={BACKGROUND} />
        <circle cx="224" cy="120" r="19" fill={INK} />
        <circle cx="224" cy="120" r="8" fill={BACKGROUND} />
        <path d="M92 104 L118 82 L168 82 L188 52 L212 52 L200 100 L224 120" fill="#FFFFFF" />
        <path d="M114 82 L166 82 L160 72 L120 72 Z" fill={BRAND} stroke={BRAND} />
        <path d="M188 52 L174 44" stroke={INK} strokeWidth="3" />
      </g>
      <text x="20" y="28" fill={INK} fontSize="11" fontFamily="Space Mono, monospace" fontWeight="700">
        {t('visual.scooter')}
      </text>
    </svg>
  );
}

export function VehicleVisual({
  vehicle,
  src,
  alt,
  className = '',
  priority = false,
  sizes = '(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw',
}: VehicleVisualProps) {
  const { t } = useI18n();
  const [imgError, setImgError] = useState(false);
  const resolvedSrc = src || vehicle?.imageUrl;
  const resolvedAlt = alt || vehicle?.imageAlt || t('vehicle.imageAlt');

  useEffect(() => {
    setImgError(false);
  }, [resolvedSrc]);

  if (resolvedSrc && !imgError) {
    return (
      <img
        src={resolvedSrc}
        alt={resolvedAlt}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        fetchPriority={priority ? 'high' : 'auto'}
        sizes={sizes}
        onError={() => setImgError(true)}
        className={`h-full w-full object-cover ${className}`}
      />
    );
  }

  if (vehicle?.illustrationType) {
    return <IllustrationSvg type={vehicle.illustrationType} />;
  }

  return (
    <div
      className="flex h-full w-full flex-col items-center justify-center gap-2 bg-surface-muted p-4 text-center"
      role="img"
      aria-label={resolvedAlt}
    >
      <CarFront className="h-9 w-9 text-brand-600" aria-hidden="true" />
      <span className="font-display text-base font-semibold text-ink">
        {vehicle?.name || 'Gari.km'}
      </span>
      {vehicle?.categoryLabel && (
        <span className="text-xs font-medium text-ink-muted">{vehicle.categoryLabel}</span>
      )}
    </div>
  );
}
