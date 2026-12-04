import JSZip from 'jszip';

export type MaskShape = 'circle' | 'rounded' | 'square';

export interface FaviconSettings {
  shape: MaskShape;
  cropEdgePct: number; // 0 to 8 (%) trims outer edge to remove corner artifacts
  zoomPct: number; // 80 to 130 (%)
  paddingPct: number; // 0 to 20 (%)
  background: 'transparent' | string;
  sharpenSmall: boolean;
  opaqueAppleIcon: boolean;
  appleBgColor: string;
  appName: string;
}

export interface GeneratedFaviconItem {
  id: string;
  filename: string;
  sizeLabel: string;
  usage: string;
  width: number;
  height: number;
  blob: Blob;
  dataUrl: string;
  byteSize: number;
}

export interface GeneratedFaviconPack {
  items: GeneratedFaviconItem[];
  icoBlob: Blob;
  icoDataUrl: string;
  manifestText: string;
  htmlSnippet: string;
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

/**
 * Applies a gentle 3x3 unsharp mask kernel to preserve legibility at 16px and 32px.
 */
function applyGentleSharpen(ctx: CanvasRenderingContext2D, size: number, amount = 0.28) {
  const imgData = ctx.getImageData(0, 0, size, size);
  const src = imgData.data;
  const out = new Uint8ClampedArray(src.length);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      if (x === 0 || y === 0 || x === size - 1 || y === size - 1) {
        out[idx] = src[idx];
        out[idx + 1] = src[idx + 1];
        out[idx + 2] = src[idx + 2];
        out[idx + 3] = src[idx + 3];
        continue;
      }

      for (let c = 0; c < 3; c++) {
        const center = src[idx + c];
        const neighbors =
          src[((y - 1) * size + x) * 4 + c] +
          src[((y + 1) * size + x) * 4 + c] +
          src[(y * size + (x - 1)) * 4 + c] +
          src[(y * size + (x + 1)) * 4 + c];
        const blur = neighbors / 4;
        out[idx + c] = center + (center - blur) * amount;
      }
      out[idx + 3] = src[idx + 3];
    }
  }

  imgData.data.set(out);
  ctx.putImageData(imgData, 0, 0);
}

/**
 * Renders a high-quality downsampled icon via progressive halving for crisp edges.
 */
export function renderIconCanvas(
  img: HTMLImageElement,
  targetSize: number,
  settings: FaviconSettings,
  forceOpaqueBackground?: string,
): HTMLCanvasElement {
  // Work at 512px master resolution first for smooth clipping & progressive downscaling
  const masterSize = Math.max(512, targetSize);
  const master = document.createElement('canvas');
  master.width = masterSize;
  master.height = masterSize;
  const mctx = master.getContext('2d');
  if (!mctx) return master;

  mctx.imageSmoothingEnabled = true;
  mctx.imageSmoothingQuality = 'high';

  const bg = forceOpaqueBackground ?? settings.background;
  if (bg !== 'transparent') {
    mctx.fillStyle = bg;
    mctx.fillRect(0, 0, masterSize, masterSize);
  } else {
    mctx.clearRect(0, 0, masterSize, masterSize);
  }

  const padPx = (settings.paddingPct / 100) * masterSize;
  const drawBox = masterSize - padPx * 2;
  const cx = masterSize / 2;
  const cy = masterSize / 2;

  mctx.save();
  // Apply shape mask inside drawBox
  if (settings.shape === 'circle') {
    mctx.beginPath();
    mctx.arc(cx, cy, drawBox / 2, 0, Math.PI * 2);
    mctx.closePath();
    mctx.clip();
  } else if (settings.shape === 'rounded') {
    drawRoundedRectPath(mctx, padPx, padPx, drawBox, drawBox, drawBox * 0.22);
    mctx.clip();
  } else {
    mctx.beginPath();
    mctx.rect(padPx, padPx, drawBox, drawBox);
    mctx.closePath();
    mctx.clip();
  }

  // Crop source square centered, trimming outer cropEdgePct to eliminate corner halos
  const minDim = Math.min(img.naturalWidth, img.naturalHeight);
  const trimPx = minDim * (settings.cropEdgePct / 100);
  const srcCropSize = Math.max(16, minDim - trimPx * 2);
  const sx = (img.naturalWidth - srcCropSize) / 2;
  const sy = (img.naturalHeight - srcCropSize) / 2;

  const zoomFactor = settings.zoomPct / 100;
  const zoomedSize = drawBox * zoomFactor;
  const dx = cx - zoomedSize / 2;
  const dy = cy - zoomedSize / 2;

  mctx.drawImage(img, sx, sy, srcCropSize, srcCropSize, dx, dy, zoomedSize, zoomedSize);
  mctx.restore();

  if (targetSize === masterSize) {
    return master;
  }

  // Progressive halving downsample for crisp anti-aliased small icons
  let currentCanvas = master;
  let currentSize = masterSize;
  while (currentSize / 2 >= targetSize) {
    const nextSize = Math.floor(currentSize / 2);
    const stepCanvas = document.createElement('canvas');
    stepCanvas.width = nextSize;
    stepCanvas.height = nextSize;
    const sctx = stepCanvas.getContext('2d');
    if (sctx) {
      sctx.imageSmoothingEnabled = true;
      sctx.imageSmoothingQuality = 'high';
      sctx.drawImage(currentCanvas, 0, 0, nextSize, nextSize);
    }
    currentCanvas = stepCanvas;
    currentSize = nextSize;
  }

  if (currentSize !== targetSize) {
    const finalCanvas = document.createElement('canvas');
    finalCanvas.width = targetSize;
    finalCanvas.height = targetSize;
    const fctx = finalCanvas.getContext('2d');
    if (fctx) {
      fctx.imageSmoothingEnabled = true;
      fctx.imageSmoothingQuality = 'high';
      fctx.drawImage(currentCanvas, 0, 0, targetSize, targetSize);
      if (settings.sharpenSmall && targetSize <= 32) {
        applyGentleSharpen(fctx, targetSize, targetSize <= 16 ? 0.34 : 0.22);
      }
    }
    return finalCanvas;
  }

  if (settings.sharpenSmall && targetSize <= 32) {
    const fctx = currentCanvas.getContext('2d');
    if (fctx) {
      applyGentleSharpen(fctx, targetSize, targetSize <= 16 ? 0.34 : 0.22);
    }
  }
  return currentCanvas;
}

function canvasToBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('Impossible de générer le PNG.'));
    }, 'image/png');
  });
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Erreur de lecture Blob.'));
    reader.readAsDataURL(blob);
  });
}

/**
 * Packages multiple PNG blobs (16x16, 32x32, 48x48) into a standard multi-resolution .ICO binary.
 */
async function buildMultiSizeIco(
  frames: Array<{ size: number; blob: Blob }>,
): Promise<Blob> {
  const buffers = await Promise.all(frames.map((f) => f.blob.arrayBuffer()));
  const headerSize = 6;
  const entrySize = 16;
  const directorySize = entrySize * frames.length;
  const totalBytes =
    headerSize +
    directorySize +
    buffers.reduce((acc, buf) => acc + buf.byteLength, 0);

  const icoBuffer = new ArrayBuffer(totalBytes);
  const view = new DataView(icoBuffer);
  const bytes = new Uint8Array(icoBuffer);

  // ICONDIR header
  view.setUint16(0, 0, true); // reserved
  view.setUint16(2, 1, true); // type 1 = ICO
  view.setUint16(4, frames.length, true); // image count

  let offset = headerSize + directorySize;
  for (let i = 0; i < frames.length; i++) {
    const size = frames[i].size;
    const pngBytes = new Uint8Array(buffers[i]);
    const dirPos = headerSize + i * entrySize;

    view.setUint8(dirPos + 0, size >= 256 ? 0 : size); // width
    view.setUint8(dirPos + 1, size >= 256 ? 0 : size); // height
    view.setUint8(dirPos + 2, 0); // palette colors
    view.setUint8(dirPos + 3, 0); // reserved
    view.setUint16(dirPos + 4, 1, true); // color planes
    view.setUint16(dirPos + 6, 32, true); // bits per pixel
    view.setUint32(dirPos + 8, pngBytes.byteLength, true); // byte size
    view.setUint32(dirPos + 12, offset, true); // offset

    bytes.set(pngBytes, offset);
    offset += pngBytes.byteLength;
  }

  return new Blob([icoBuffer], { type: 'image/x-icon' });
}

export async function generateFaviconPack(
  img: HTMLImageElement,
  settings: FaviconSettings,
): Promise<GeneratedFaviconPack> {
  const specs: Array<{
    id: string;
    filename: string;
    size: number;
    usage: string;
    forceBg?: string;
  }> = [
    {
      id: 'png-16',
      filename: 'favicon-16x16.png',
      size: 16,
      usage: 'Onglet navigateur classique',
    },
    {
      id: 'png-32',
      filename: 'favicon-32x32.png',
      size: 32,
      usage: 'Onglet haute densité (Retina) et favoris',
    },
    {
      id: 'png-48',
      filename: 'favicon-48x48.png',
      size: 48,
      usage: 'Résultats de recherche Google & raccourcis',
    },
    {
      id: 'apple-180',
      filename: 'apple-touch-icon.png',
      size: 180,
      usage: "Écran d'accueil iOS / iPadOS (Safari)",
      forceBg:
        settings.opaqueAppleIcon && settings.background === 'transparent'
          ? settings.appleBgColor
          : undefined,
    },
    {
      id: 'android-192',
      filename: 'android-chrome-192x192.png',
      size: 192,
      usage: 'Icône Android Chrome & PWA',
    },
    {
      id: 'android-512',
      filename: 'android-chrome-512x512.png',
      size: 512,
      usage: 'Écran de démarrage PWA haute résolution',
    },
  ];

  const items: GeneratedFaviconItem[] = [];
  for (const spec of specs) {
    const canvas = renderIconCanvas(img, spec.size, settings, spec.forceBg);
    const blob = await canvasToBlob(canvas);
    const dataUrl = await blobToDataUrl(blob);
    items.push({
      id: spec.id,
      filename: spec.filename,
      sizeLabel: `${spec.size}×${spec.size}`,
      usage: spec.usage,
      width: spec.size,
      height: spec.size,
      blob,
      dataUrl,
      byteSize: blob.size,
    });
  }

  const f16 = items.find((i) => i.width === 16)!;
  const f32 = items.find((i) => i.width === 32)!;
  const f48 = items.find((i) => i.width === 48)!;

  const icoBlob = await buildMultiSizeIco([
    { size: 16, blob: f16.blob },
    { size: 32, blob: f32.blob },
    { size: 48, blob: f48.blob },
  ]);
  const icoDataUrl = await blobToDataUrl(icoBlob);

  const icoItem: GeneratedFaviconItem = {
    id: 'ico-multi',
    filename: 'favicon.ico',
    sizeLabel: '16 / 32 / 48',
    usage: 'Multi-tailles universel (tous navigateurs)',
    width: 48,
    height: 48,
    blob: icoBlob,
    dataUrl: f48.dataUrl,
    byteSize: icoBlob.size,
  };

  const manifestObj = {
    name: settings.appName || 'Gario',
    short_name: settings.appName || 'Gario',
    icons: [
      {
        src: '/android-chrome-192x192.png',
        sizes: '192x192',
        type: 'image/png',
      },
      {
        src: '/android-chrome-512x512.png',
        sizes: '512x512',
        type: 'image/png',
      },
    ],
    theme_color: settings.appleBgColor,
    background_color: settings.appleBgColor,
    display: 'standalone',
  };

  const manifestText = JSON.stringify(manifestObj, null, 2);

  const htmlSnippet = `<link rel="icon" href="/favicon.ico" sizes="48x48" />
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
<link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png" />
<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
<link rel="manifest" href="/site.webmanifest" />
<meta name="theme-color" content="${settings.appleBgColor}" />`;

  return {
    items: [icoItem, ...items],
    icoBlob,
    icoDataUrl,
    manifestText,
    htmlSnippet,
  };
}

export async function downloadPackAsZip(pack: GeneratedFaviconPack, slug = 'gario') {
  const zip = new JSZip();
  for (const item of pack.items) {
    zip.file(item.filename, item.blob);
  }
  zip.file('site.webmanifest', pack.manifestText);
  zip.file('html-head-tags.html', pack.htmlSnippet);

  const zipBlob = await zip.generateAsync({ type: 'blob' });
  triggerDownload(zipBlob, `${slug}-favicons.zip`);
}

export function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} o`;
  return `${(bytes / 1024).toFixed(1)} Ko`;
}
