import { Lock, Plus, Search, Star, X } from 'lucide-react';

interface BrowserPreviewProps {
  icon16Url: string;
  icon32Url: string;
  appleIconUrl: string;
  siteTitle: string;
}

export function BrowserPreview({
  icon16Url,
  icon32Url,
  appleIconUrl,
  siteTitle,
}: BrowserPreviewProps) {
  const displayTitle = siteTitle.trim() || 'Gario';

  return (
    <div className="space-y-6">
      {/* Light & Dark Browser Tabs */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Light Browser */}
        <div className="rounded-xl border border-[#E2E3DF] bg-[#ECECE9] overflow-hidden">
          <div className="px-3 pt-2.5 flex items-center gap-2">
            <div className="flex items-center gap-1.5 mr-1 shrink-0" aria-hidden="true">
              <span className="w-2.5 h-2.5 rounded-full bg-[#D4D5D0]" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#D4D5D0]" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#D4D5D0]" />
            </div>
            <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-t-lg border-t border-x border-[#E2E3DF] min-w-0 max-w-[200px] flex-1">
              <img
                src={icon16Url}
                alt="Aperçu favicon onglet clair"
                className="w-4 h-4 shrink-0 object-contain"
              />
              <span className="text-xs font-medium text-[#141715] truncate">
                {displayTitle} — Accueil
              </span>
              <X className="w-3 h-3 text-[#707571] ml-auto shrink-0" aria-hidden="true" />
            </div>
            <Plus className="w-3.5 h-3.5 text-[#707571] shrink-0" aria-hidden="true" />
          </div>
          <div className="bg-white border-t border-[#E2E3DF] px-3 py-2 flex items-center gap-2">
            <div className="flex-1 flex items-center gap-2 bg-[#F6F6F4] rounded-md px-2.5 py-1 text-xs text-[#5B605C]">
              <Lock className="w-3 h-3 shrink-0" aria-hidden="true" />
              <span className="truncate font-mono text-[11px]">
                https://{displayTitle.toLowerCase().replace(/[^a-z0-9]/g, '') || 'gario'}.fr
              </span>
              <Star className="w-3 h-3 ml-auto shrink-0" aria-hidden="true" />
            </div>
          </div>
          <div className="bg-white px-3 py-2 border-t border-[#F0F0EC] flex items-center justify-between text-[11px] text-[#6B706C]">
            <span>Onglet navigateur clair</span>
            <span className="tabular-nums font-mono">16×16 px</span>
          </div>
        </div>

        {/* Dark Browser */}
        <div className="rounded-xl border border-[#2B302C] bg-[#181B19] overflow-hidden">
          <div className="px-3 pt-2.5 flex items-center gap-2">
            <div className="flex items-center gap-1.5 mr-1 shrink-0" aria-hidden="true">
              <span className="w-2.5 h-2.5 rounded-full bg-[#343A36]" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#343A36]" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#343A36]" />
            </div>
            <div className="flex items-center gap-2 bg-[#252926] px-3 py-1.5 rounded-t-lg border-t border-x border-[#323834] min-w-0 max-w-[200px] flex-1">
              <img
                src={icon16Url}
                alt="Aperçu favicon onglet sombre"
                className="w-4 h-4 shrink-0 object-contain"
              />
              <span className="text-xs font-medium text-[#F2F3F0] truncate">
                {displayTitle} — Accueil
              </span>
              <X className="w-3 h-3 text-[#8E948F] ml-auto shrink-0" aria-hidden="true" />
            </div>
            <Plus className="w-3.5 h-3.5 text-[#8E948F] shrink-0" aria-hidden="true" />
          </div>
          <div className="bg-[#252926] border-t border-[#323834] px-3 py-2 flex items-center gap-2">
            <div className="flex-1 flex items-center gap-2 bg-[#181B19] rounded-md px-2.5 py-1 text-xs text-[#A3A8A4]">
              <Lock className="w-3 h-3 shrink-0" aria-hidden="true" />
              <span className="truncate font-mono text-[11px]">
                https://{displayTitle.toLowerCase().replace(/[^a-z0-9]/g, '') || 'gario'}.fr
              </span>
              <Star className="w-3 h-3 ml-auto shrink-0" aria-hidden="true" />
            </div>
          </div>
          <div className="bg-[#252926] px-3 py-2 border-t border-[#2E3430] flex items-center justify-between text-[11px] text-[#9BA19C]">
            <span>Onglet navigateur sombre</span>
            <span className="tabular-nums font-mono">16×16 px</span>
          </div>
        </div>
      </div>

      {/* Google Search Result & Mobile Home Screen */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        {/* Google SERP Preview */}
        <div className="md:col-span-8 rounded-xl border border-[#E2E3DF] bg-white p-4">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-[#5B605C]">
              Résultat de recherche Google
            </span>
            <span className="text-[11px] font-mono tabular-nums text-[#707571]">
              32×32 px
            </span>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-[#F6F6F4] border border-[#E2E3DF] flex items-center justify-center shrink-0 overflow-hidden">
              <img
                src={icon32Url}
                alt="Aperçu moteur de recherche"
                className="w-6 h-6 object-contain"
              />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-medium text-[#141715] leading-tight">
                {displayTitle}
              </div>
              <div className="text-[11px] text-[#5B605C] font-mono truncate">
                https://{displayTitle.toLowerCase().replace(/[^a-z0-9]/g, '') || 'gario'}.fr
              </div>
              <div className="mt-1.5 text-sm font-medium text-[#1A0DAB] leading-snug">
                {displayTitle} — Mobilité &amp; Signature Automobile
              </div>
              <p className="mt-0.5 text-xs text-[#4D5156] line-clamp-2">
                Découvrez l&apos;identité visuelle et les services de {displayTitle}, optimisés pour tous vos écrans et navigateurs.
              </p>
            </div>
            <Search className="w-4 h-4 text-[#9AA0A6] shrink-0 ml-auto hidden sm:block" aria-hidden="true" />
          </div>
        </div>

        {/* Mobile Home Screen App Icon */}
        <div className="md:col-span-4 rounded-xl border border-[#E2E3DF] bg-[#223027] p-4 flex flex-col justify-between text-white">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-white/80">
              Écran iOS / Android
            </span>
            <span className="text-[11px] font-mono tabular-nums text-white/60">
              180 px
            </span>
          </div>
          <div className="my-3 flex flex-col items-center justify-center">
            <div className="w-16 h-16 rounded-[15px] overflow-hidden shadow-md border border-white/15 bg-[#223027]">
              <img
                src={appleIconUrl}
                alt="Aperçu icône mobile"
                className="w-full h-full object-cover"
              />
            </div>
            <span className="mt-2 text-xs font-medium tracking-wide text-white/95 truncate max-w-[110px]">
              {displayTitle}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
