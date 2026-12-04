import { ChangeEvent, useEffect, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  ImagePlus,
  RotateCcw,
} from 'lucide-react';
import { BrowserPreview } from './components/BrowserPreview';
import {
  FaviconSettings,
  GeneratedFaviconItem,
  GeneratedFaviconPack,
  MaskShape,
  downloadPackAsZip,
  formatBytes,
  generateFaviconPack,
  triggerDownload,
} from './utils/faviconEngine';

const DEFAULT_IMAGE_SRC = '/assets/aistudio/image_be8346c5.png';

const DEFAULT_SETTINGS: FaviconSettings = {
  shape: 'circle',
  cropEdgePct: 1.5,
  zoomPct: 100,
  paddingPct: 0,
  background: 'transparent',
  sharpenSmall: true,
  opaqueAppleIcon: true,
  appleBgColor: '#223027',
  appName: 'Gario',
};

const PRESET_BACKGROUNDS: Array<{ label: string; value: string }> = [
  { label: 'Transparent', value: 'transparent' },
  { label: 'Vert Gario', value: '#223027' },
  { label: 'Blanc', value: '#FFFFFF' },
  { label: 'Noir', value: '#111312' },
];

export default function App() {
  const [imageSrc, setImageSrc] = useState<string>(DEFAULT_IMAGE_SRC);
  const [imageLabel, setImageLabel] = useState<string>('logo-gario.png');
  const [sourceDimensions, setSourceDimensions] = useState<{
    width: number;
    height: number;
  } | null>(null);
  const [settings, setSettings] = useState<FaviconSettings>(DEFAULT_SETTINGS);
  const [pack, setPack] = useState<GeneratedFaviconPack | null>(null);
  const [isProcessing, setIsProcessing] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isDownloadingZip, setIsDownloadingZip] = useState<boolean>(false);
  const [copiedTarget, setCopiedTarget] = useState<'html' | 'manifest' | null>(null);

  const loadedImageRef = useRef<HTMLImageElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const objectUrlRef = useRef<string | null>(null);

  // Load source image whenever imageSrc changes
  useEffect(() => {
    let cancelled = false;
    setIsProcessing(true);
    setErrorMessage(null);

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (cancelled) return;
      loadedImageRef.current = img;
      setSourceDimensions({ width: img.naturalWidth, height: img.naturalHeight });
      generateFaviconPack(img, settings)
        .then((result) => {
          if (!cancelled) {
            setPack(result);
            setIsProcessing(false);
          }
        })
        .catch(() => {
          if (!cancelled) {
            setErrorMessage("Impossible de traiter l'image sélectionnée.");
            setIsProcessing(false);
          }
        });
    };
    img.onerror = () => {
      if (cancelled) return;
      setErrorMessage("Le chargement de l'image a échoué.");
      setIsProcessing(false);
    };
    img.src = imageSrc;

    return () => {
      cancelled = true;
    };
  }, [imageSrc]);

  // Re-render favicon pack whenever settings change
  useEffect(() => {
    const img = loadedImageRef.current;
    if (!img) return;

    let cancelled = false;
    const timer = window.setTimeout(() => {
      generateFaviconPack(img, settings)
        .then((result) => {
          if (!cancelled) {
            setPack(result);
            setIsProcessing(false);
          }
        })
        .catch(() => {
          if (!cancelled) {
            setErrorMessage('Erreur lors de la génération des formats.');
          }
        });
    }, 35);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [settings]);

  // Sync live favicon in current document head
  useEffect(() => {
    if (!pack) return;
    const png32 = pack.items.find((item) => item.width === 32 && item.id === 'png-32');
    if (!png32) return;

    const existing = document.querySelector<HTMLLinkElement>('link[data-live-favicon="true"]');
    if (existing) {
      existing.href = png32.dataUrl;
    } else {
      const link = document.createElement('link');
      link.rel = 'icon';
      link.type = 'image/png';
      link.sizes = '32x32';
      link.dataset.liveFavicon = 'true';
      link.href = png32.dataUrl;
      document.head.appendChild(link);
    }
  }, [pack]);

  // Clean up uploaded object URL on unmount
  useEffect(() => {
    return () => {
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
      }
    };
  }, []);

  const handleFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setErrorMessage('Veuillez sélectionner un fichier image valide (PNG, JPG, SVG ou WebP).');
      return;
    }

    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
    }
    const nextUrl = URL.createObjectURL(file);
    objectUrlRef.current = nextUrl;
    setImageLabel(file.name);
    setImageSrc(nextUrl);
    e.target.value = '';
  };

  const handleReset = () => {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
    setImageSrc(DEFAULT_IMAGE_SRC);
    setImageLabel('logo-gario.png');
    setSettings(DEFAULT_SETTINGS);
  };

  const handleDownloadZip = async () => {
    if (!pack || isDownloadingZip) return;
    setIsDownloadingZip(true);
    try {
      const slug =
        settings.appName
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '') || 'gario';
      await downloadPackAsZip(pack, slug);
    } finally {
      setIsDownloadingZip(false);
    }
  };

  const handleDownloadItem = (item: GeneratedFaviconItem) => {
    triggerDownload(item.blob, item.filename);
  };

  const handleDownloadManifest = () => {
    if (!pack) return;
    const blob = new Blob([pack.manifestText], { type: 'application/manifest+json' });
    triggerDownload(blob, 'site.webmanifest');
  };

  const handleCopy = async (target: 'html' | 'manifest', text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedTarget(target);
      window.setTimeout(() => {
        setCopiedTarget((prev) => (prev === target ? null : prev));
      }, 2000);
    } catch {
      setErrorMessage('La copie dans le presse-papiers a été refusée par le navigateur.');
    }
  };

  const icon16 = pack?.items.find((i) => i.id === 'png-16')?.dataUrl ?? '/favicon-16x16.png';
  const icon32 = pack?.items.find((i) => i.id === 'png-32')?.dataUrl ?? '/favicon-32x32.png';
  const icon48 = pack?.items.find((i) => i.id === 'png-48')?.dataUrl ?? '/favicon-48x48.png';
  const appleIcon =
    pack?.items.find((i) => i.id === 'apple-180')?.dataUrl ?? '/apple-touch-icon.png';
  const heroIcon =
    pack?.items.find((i) => i.id === 'android-512')?.dataUrl ?? '/android-chrome-512x512.png';
  const icoItem = pack?.items.find((i) => i.id === 'ico-multi') ?? null;

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F6F4] text-[#141715]">
      {/* Strict 3-Zone Top Bar */}
      <header className="border-b border-[#E2E3DF] bg-white">
        <div className="max-w-[1200px] mx-auto px-6 py-4 flex items-center justify-between gap-8">
          <a
            href="#apercu"
            className="font-display text-lg font-bold tracking-tight text-[#141715] whitespace-nowrap shrink-0"
          >
            Gario Favicon
          </a>

          <nav
            aria-label="Navigation principale"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-[#5B605C]"
          >
            <a
              href="#apercu"
              className="hover:text-[#141715] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Aperçu
            </a>
            <a
              href="#formats"
              className="hover:text-[#141715] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Fichiers générés
            </a>
            <a
              href="#integration"
              className="hover:text-[#141715] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Code HTML
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleDownloadZip}
              disabled={!pack || isDownloadingZip}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-[#223027] text-white hover:bg-[#19241D] disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#223027]"
            >
              <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{isDownloadingZip ? 'Préparation…' : 'Télécharger le pack (.zip)'}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-[1200px] w-full mx-auto px-6 py-10 space-y-14">
        {/* Intro Heading */}
        <section aria-labelledby="studio-heading" className="max-w-2xl">
          <h1
            id="studio-heading"
            className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#141715] text-balance"
          >
            Votre favicon prêt pour tous les navigateurs
          </h1>
          <p className="mt-2.5 text-[15px] leading-relaxed text-[#5B605C]">
            Le logo circulaire a été détouré automatiquement avec fond transparent et converti en{' '}
            <span className="font-mono text-[#141715]">favicon.ico</span>, PNG haute netteté, icône iOS et manifeste PWA.
          </p>
        </section>

        {errorMessage && (
          <div
            role="alert"
            className="rounded-xl border border-[#DC2626]/30 bg-[#FEF2F2] px-4 py-3 text-sm text-[#991B1B]"
          >
            {errorMessage}
          </div>
        )}

        {/* Studio Workspace Split */}
        <section
          id="apercu"
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
        >
          {/* Left Panel: Controls */}
          <div className="lg:col-span-5 rounded-xl border border-[#E2E3DF] bg-white p-6 space-y-6">
            {/* Source Image Bar */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-sm font-semibold text-[#141715]">Image source</h2>
                {sourceDimensions && (
                  <span className="text-xs font-mono tabular-nums text-[#6B706C]">
                    {sourceDimensions.width}×{sourceDimensions.height} px
                  </span>
                )}
              </div>

              <div className="flex items-center gap-3 p-3 rounded-lg border border-[#E2E3DF] bg-[#F6F6F4]">
                <img
                  src={imageSrc}
                  alt="Image source"
                  className="w-11 h-11 rounded-md object-cover border border-[#E2E3DF] shrink-0 bg-white"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-[#141715] truncate">{imageLabel}</p>
                  <p className="text-xs text-[#6B706C]">PNG / JPG / SVG pris en charge</p>
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="sr-only"
                  aria-label="Importer une autre image"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-[#D4D5D0] bg-white text-[#141715] hover:bg-[#F6F6F4] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <ImagePlus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Changer</span>
                </button>
              </div>
            </div>

            <hr className="border-[#ECECE9]" />

            {/* App / Site Name */}
            <div>
              <label
                htmlFor="app-name-input"
                className="block text-sm font-semibold text-[#141715] mb-2"
              >
                Nom du site
              </label>
              <input
                id="app-name-input"
                type="text"
                value={settings.appName}
                onChange={(e) =>
                  setSettings((prev) => ({ ...prev, appName: e.target.value }))
                }
                placeholder="Gario"
                className="w-full rounded-lg border border-[#D4D5D0] bg-white px-3 py-2 text-sm text-[#141715] focus:border-[#223027] focus:outline-none"
              />
            </div>

            {/* Mask Shape */}
            <div>
              <span className="block text-sm font-semibold text-[#141715] mb-2">
                Découpe du contour
              </span>
              <div className="grid grid-cols-3 gap-1 p-1 bg-[#F2F2EF] rounded-lg">
                {(
                  [
                    { id: 'circle', label: 'Cercle' },
                    { id: 'rounded', label: 'Arrondi' },
                    { id: 'square', label: 'Carré' },
                  ] as Array<{ id: MaskShape; label: string }>
                ).map((item) => {
                  const active = settings.shape === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSettings((prev) => ({ ...prev, shape: item.id }))}
                      className={`px-3 py-2 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        active
                          ? 'bg-white text-[#141715] shadow-xs'
                          : 'text-[#5B605C] hover:text-[#141715]'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Background Mode */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-semibold text-[#141715]">Arrière-plan</span>
                <span className="text-xs font-mono text-[#6B706C]">
                  {settings.background === 'transparent' ? 'Transparent' : settings.background}
                </span>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {PRESET_BACKGROUNDS.map((preset) => {
                  const active = settings.background === preset.value;
                  return (
                    <button
                      key={preset.value}
                      type="button"
                      onClick={() =>
                        setSettings((prev) => ({ ...prev, background: preset.value }))
                      }
                      className={`px-2.5 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 ${
                        active
                          ? 'border-[#223027] bg-[#223027]/5 text-[#141715]'
                          : 'border-[#E2E3DF] bg-white text-[#5B605C] hover:border-[#C5C7C1]'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`w-3 h-3 rounded-full border border-black/15 shrink-0 ${
                          preset.value === 'transparent' ? 'checkerboard-bg' : ''
                        }`}
                        style={
                          preset.value === 'transparent'
                            ? undefined
                            : { backgroundColor: preset.value }
                        }
                      />
                      <span className="truncate">{preset.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Precision Sliders */}
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <label htmlFor="crop-edge-range" className="font-medium text-[#141715]">
                    Rogner le bord externe
                  </label>
                  <span className="font-mono tabular-nums text-[#5B605C]">
                    {settings.cropEdgePct.toFixed(1)}%
                  </span>
                </div>
                <input
                  id="crop-edge-range"
                  type="range"
                  min={0}
                  max={8}
                  step={0.5}
                  value={settings.cropEdgePct}
                  onChange={(e) =>
                    setSettings((prev) => ({
                      ...prev,
                      cropEdgePct: Number(e.target.value),
                    }))
                  }
                  className="w-full accent-[#223027] cursor-pointer"
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <label htmlFor="zoom-range" className="font-medium text-[#141715]">
                    Zoom interne
                  </label>
                  <span className="font-mono tabular-nums text-[#5B605C]">
                    {settings.zoomPct}%
                  </span>
                </div>
                <input
                  id="zoom-range"
                  type="range"
                  min={80}
                  max={130}
                  step={1}
                  value={settings.zoomPct}
                  onChange={(e) =>
                    setSettings((prev) => ({ ...prev, zoomPct: Number(e.target.value) }))
                  }
                  className="w-full accent-[#223027] cursor-pointer"
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <label htmlFor="padding-range" className="font-medium text-[#141715]">
                    Marge extérieure
                  </label>
                  <span className="font-mono tabular-nums text-[#5B605C]">
                    {settings.paddingPct}%
                  </span>
                </div>
                <input
                  id="padding-range"
                  type="range"
                  min={0}
                  max={20}
                  step={1}
                  value={settings.paddingPct}
                  onChange={(e) =>
                    setSettings((prev) => ({
                      ...prev,
                      paddingPct: Number(e.target.value),
                    }))
                  }
                  className="w-full accent-[#223027] cursor-pointer"
                />
              </div>
            </div>

            <hr className="border-[#ECECE9]" />

            {/* Toggles */}
            <div className="space-y-3">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.sharpenSmall}
                  onChange={(e) =>
                    setSettings((prev) => ({ ...prev, sharpenSmall: e.target.checked }))
                  }
                  className="mt-0.5 w-4 h-4 rounded accent-[#223027]"
                />
                <span className="text-xs leading-relaxed text-[#434844]">
                  <strong className="block font-medium text-[#141715]">
                    Optimiser la netteté (16 px et 32 px)
                  </strong>
                  Renforce les détails du lettrage aux très petites dimensions d&apos;onglets.
                </span>
              </label>

              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.opaqueAppleIcon}
                  onChange={(e) =>
                    setSettings((prev) => ({
                      ...prev,
                      opaqueAppleIcon: e.target.checked,
                    }))
                  }
                  className="mt-0.5 w-4 h-4 rounded accent-[#223027]"
                />
                <span className="text-xs leading-relaxed text-[#434844]">
                  <strong className="block font-medium text-[#141715]">
                    Fond plein pour Apple Touch Icon (iOS)
                  </strong>
                  Évite les coins noirs sur iPhone et iPad lorsque le fond principal est transparent.
                </span>
              </label>
            </div>

            <div className="pt-1 flex items-center justify-between">
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5B605C] hover:text-[#141715] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Réinitialiser les réglages</span>
              </button>
            </div>
          </div>

          {/* Right Panel: Live Previews */}
          <div className="lg:col-span-7 space-y-6">
            {/* Master & Pixel-Scale Inspection */}
            <div className="rounded-xl border border-[#E2E3DF] bg-white p-6">
              <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
                <div>
                  <h2 className="text-sm font-semibold text-[#141715]">
                    Rendu haute définition et échelles réelles
                  </h2>
                  <p className="text-xs text-[#6B706C] mt-0.5">
                    Le damier indique les zones transparentes autour de l&apos;icône.
                  </p>
                </div>

                {icoItem && (
                  <button
                    type="button"
                    onClick={() => handleDownloadItem(icoItem)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-[#D4D5D0] bg-white text-[#141715] hover:bg-[#F6F6F4] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>Télécharger favicon.ico</span>
                  </button>
                )}
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-8">
                {/* 160px Master Display */}
                <div className="checkerboard-bg w-44 h-44 rounded-xl border border-[#E2E3DF] flex items-center justify-center p-4 shrink-0">
                  {isProcessing && !pack ? (
                    <div className="w-28 h-28 rounded-full bg-[#E2E3DF] animate-pulse" />
                  ) : (
                    <img
                      src={heroIcon}
                      alt="Aperçu principal du favicon"
                      className="w-36 h-36 object-contain"
                    />
                  )}
                </div>

                {/* True pixel scales */}
                <div className="flex-1 w-full grid grid-cols-3 gap-4">
                  <div className="flex flex-col items-center justify-center p-4 rounded-lg border border-[#E2E3DF] bg-[#FAFAFA]">
                    <div className="checkerboard-bg w-16 h-16 rounded-md flex items-center justify-center border border-[#E2E3DF]">
                      <img src={icon48} alt="Aperçu 48 pixels" className="w-12 h-12" />
                    </div>
                    <span className="mt-2.5 text-xs font-mono tabular-nums text-[#141715]">
                      48×48 px
                    </span>
                    <span className="text-[11px] text-[#6B706C]">Google / Bureau</span>
                  </div>

                  <div className="flex flex-col items-center justify-center p-4 rounded-lg border border-[#E2E3DF] bg-[#FAFAFA]">
                    <div className="checkerboard-bg w-16 h-16 rounded-md flex items-center justify-center border border-[#E2E3DF]">
                      <img src={icon32} alt="Aperçu 32 pixels" className="w-8 h-8" />
                    </div>
                    <span className="mt-2.5 text-xs font-mono tabular-nums text-[#141715]">
                      32×32 px
                    </span>
                    <span className="text-[11px] text-[#6B706C]">Onglet Retina</span>
                  </div>

                  <div className="flex flex-col items-center justify-center p-4 rounded-lg border border-[#E2E3DF] bg-[#FAFAFA]">
                    <div className="checkerboard-bg w-16 h-16 rounded-md flex items-center justify-center border border-[#E2E3DF]">
                      <img src={icon16} alt="Aperçu 16 pixels" className="w-4 h-4" />
                    </div>
                    <span className="mt-2.5 text-xs font-mono tabular-nums text-[#141715]">
                      16×16 px
                    </span>
                    <span className="text-[11px] text-[#6B706C]">Onglet standard</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Browser & Device Context Previews */}
            <BrowserPreview
              icon16Url={icon16}
              icon32Url={icon32}
              appleIconUrl={appleIcon}
              siteTitle={settings.appName}
            />
          </div>
        </section>

        {/* Deliverables Table */}
        <section id="formats" aria-labelledby="formats-heading" className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2
                id="formats-heading"
                className="font-display text-2xl font-semibold tracking-tight text-[#141715]"
              >
                Fichiers générés
              </h2>
              <p className="mt-1 text-sm text-[#5B605C]">
                Téléchargez chaque format séparément ou récupérez l&apos;archive complète.
              </p>
            </div>
            <button
              type="button"
              onClick={handleDownloadZip}
              disabled={!pack || isDownloadingZip}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-[#223027] text-white hover:bg-[#19241D] disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Tout télécharger (.zip)</span>
            </button>
          </div>

          <div className="rounded-xl border border-[#E2E3DF] bg-white overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E2E3DF] text-xs font-medium text-[#6B706C] bg-[#FAFAFA]">
                  <th className="py-3 pl-5 pr-3">Aperçu</th>
                  <th className="py-3 px-3">Nom du fichier</th>
                  <th className="py-3 px-3">Utilisation recommandée</th>
                  <th className="py-3 px-3 text-right">Dimensions</th>
                  <th className="py-3 px-3 text-right">Poids</th>
                  <th className="py-3 pl-3 pr-5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ECECE9] text-sm">
                {pack?.items.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-[#F9F9F7] transition-colors"
                  >
                    <td className="py-3 pl-5 pr-3">
                      <div className="checkerboard-bg w-9 h-9 rounded-md border border-[#E2E3DF] flex items-center justify-center overflow-hidden">
                        <img
                          src={item.dataUrl}
                          alt={item.filename}
                          className="w-7 h-7 object-contain"
                        />
                      </div>
                    </td>
                    <td className="py-3 px-3 font-mono text-xs font-medium text-[#141715] whitespace-nowrap">
                      {item.filename}
                    </td>
                    <td className="py-3 px-3 text-xs text-[#5B605C]">
                      {item.usage}
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-xs tabular-nums text-[#141715] whitespace-nowrap">
                      {item.sizeLabel} px
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-xs tabular-nums text-[#5B605C] whitespace-nowrap">
                      {formatBytes(item.byteSize)}
                    </td>
                    <td className="py-3 pl-3 pr-5 text-right">
                      <button
                        type="button"
                        onClick={() => handleDownloadItem(item)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-[#D4D5D0] bg-white text-[#141715] hover:bg-[#F6F6F4] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>Télécharger</span>
                      </button>
                    </td>
                  </tr>
                ))}
                {pack && (
                  <tr className="hover:bg-[#F9F9F7] transition-colors">
                    <td className="py-3 pl-5 pr-3">
                      <div className="w-9 h-9 rounded-md border border-[#E2E3DF] bg-[#F6F6F4] flex items-center justify-center font-mono text-[10px] font-medium text-[#5B605C]">
                        JSON
                      </div>
                    </td>
                    <td className="py-3 px-3 font-mono text-xs font-medium text-[#141715] whitespace-nowrap">
                      site.webmanifest
                    </td>
                    <td className="py-3 px-3 text-xs text-[#5B605C]">
                      Configuration d&apos;icônes et thème PWA
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-xs tabular-nums text-[#6B706C] whitespace-nowrap">
                      —
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-xs tabular-nums text-[#5B605C] whitespace-nowrap">
                      {formatBytes(new Blob([pack.manifestText]).size)}
                    </td>
                    <td className="py-3 pl-3 pr-5 text-right">
                      <button
                        type="button"
                        onClick={handleDownloadManifest}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-[#D4D5D0] bg-white text-[#141715] hover:bg-[#F6F6F4] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>Télécharger</span>
                      </button>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* HTML Integration Code */}
        <section id="integration" aria-labelledby="integration-heading" className="space-y-4">
          <div>
            <h2
              id="integration-heading"
              className="font-display text-2xl font-semibold tracking-tight text-[#141715]"
            >
              Intégration HTML
            </h2>
            <p className="mt-1 text-sm text-[#5B605C]">
              Placez les fichiers téléchargés à la racine du dossier <span className="font-mono text-[#141715]">public/</span> de votre site, puis copiez ces balises dans votre <span className="font-mono text-[#141715]">&lt;head&gt;</span>.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* HTML snippet */}
            <div className="lg:col-span-7 rounded-xl border border-[#E2E3DF] bg-[#181B19] text-[#F2F3F0] overflow-hidden flex flex-col">
              <div className="px-4 py-3 border-b border-[#2C312D] flex items-center justify-between gap-4">
                <span className="font-mono text-xs text-[#A3A8A4]">index.html — &lt;head&gt;</span>
                <button
                  type="button"
                  onClick={() => pack && handleCopy('html', pack.htmlSnippet)}
                  disabled={!pack}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md bg-[#2A302B] text-white hover:bg-[#363E38] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  {copiedTarget === 'html' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#4ADE80]" aria-hidden="true" />
                      <span>Copié</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Copier</span>
                    </>
                  )}
                </button>
              </div>
              <pre className="p-4 text-xs leading-relaxed font-mono overflow-x-auto text-[#E2E5E2] flex-1">
                <code>{pack?.htmlSnippet ?? ''}</code>
              </pre>
            </div>

            {/* Webmanifest snippet */}
            <div className="lg:col-span-5 rounded-xl border border-[#E2E3DF] bg-[#181B19] text-[#F2F3F0] overflow-hidden flex flex-col">
              <div className="px-4 py-3 border-b border-[#2C312D] flex items-center justify-between gap-4">
                <span className="font-mono text-xs text-[#A3A8A4]">site.webmanifest</span>
                <button
                  type="button"
                  onClick={() => pack && handleCopy('manifest', pack.manifestText)}
                  disabled={!pack}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md bg-[#2A302B] text-white hover:bg-[#363E38] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  {copiedTarget === 'manifest' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#4ADE80]" aria-hidden="true" />
                      <span>Copié</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Copier</span>
                    </>
                  )}
                </button>
              </div>
              <pre className="p-4 text-xs leading-relaxed font-mono overflow-x-auto text-[#E2E5E2] flex-1">
                <code>{pack?.manifestText ?? ''}</code>
              </pre>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#E2E3DF] bg-white mt-12">
        <div className="max-w-[1200px] mx-auto px-6 py-5 flex flex-wrap items-center justify-between gap-4 text-xs text-[#6B706C]">
          <span>Gario Favicon · Traitement local dans votre navigateur</span>
          <span>Formats générés : ICO, PNG (16 à 512 px), Apple Touch Icon, Web Manifest</span>
        </div>
      </footer>
    </div>
  );
}
