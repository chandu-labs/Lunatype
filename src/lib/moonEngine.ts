export type MoonGlyph =
  | '🌑'
  | '🌒'
  | '🌓'
  | '🌔'
  | '🌕'
  | '🌖'
  | '🌗'
  | '🌘'
  | '🌙';

export const MIN_GRID_DIM = 1;
export const MAX_GRID_DIM = 1080;
export const DOM_GRID_CELL_LIMIT = 2500;
export const TEXT_PREVIEW_CELL_LIMIT = 12000;

export interface MoonDescriptor {
  glyph: MoonGlyph;
  name: string;
  phaseNote: string;
  /** Average perceived luminance (0 = dark, 1 = fully lit). */
  mean: number;
  /** 4 vertical strip luminances from left edge to right edge inside the circular disk. */
  strips: [number, number, number, number];
  /** Optional accent glyph (not part of the standard 8-phase cycle). */
  isAccent?: boolean;
}

export const MOON_DESCRIPTORS: MoonDescriptor[] = [
  {
    glyph: '🌑',
    name: 'New Moon',
    phaseNote: 'Solid dark cell',
    mean: 0.0,
    strips: [0.0, 0.0, 0.0, 0.0],
  },
  {
    glyph: '🌒',
    name: 'Waxing Crescent',
    phaseNote: 'Thin light on right edge',
    mean: 0.22,
    strips: [0.0, 0.0, 0.14, 0.78],
  },
  {
    glyph: '🌓',
    name: 'First Quarter',
    phaseNote: 'Right half illuminated',
    mean: 0.5,
    strips: [0.0, 0.02, 0.98, 1.0],
  },
  {
    glyph: '🌔',
    name: 'Waxing Gibbous',
    phaseNote: 'Dark crescent on left edge',
    mean: 0.76,
    strips: [0.16, 0.86, 1.0, 1.0],
  },
  {
    glyph: '🌕',
    name: 'Full Moon',
    phaseNote: 'Solid lit cell',
    mean: 1.0,
    strips: [1.0, 1.0, 1.0, 1.0],
  },
  {
    glyph: '🌖',
    name: 'Waning Gibbous',
    phaseNote: 'Dark crescent on right edge',
    mean: 0.76,
    strips: [1.0, 1.0, 0.86, 0.16],
  },
  {
    glyph: '🌗',
    name: 'Last Quarter',
    phaseNote: 'Left half illuminated',
    mean: 0.5,
    strips: [1.0, 0.98, 0.02, 0.0],
  },
  {
    glyph: '🌘',
    name: 'Waning Crescent',
    phaseNote: 'Thin light on left edge',
    mean: 0.22,
    strips: [0.78, 0.14, 0.0, 0.0],
  },
  {
    glyph: '🌙',
    name: 'Crescent Accent',
    phaseNote: 'Highlight glyph for eyes & glints',
    mean: 0.38,
    strips: [0.08, 0.22, 0.42, 0.82],
    isAccent: true,
  },
];

export const DESCRIPTOR_BY_GLYPH = new Map<MoonGlyph, MoonDescriptor>(
  MOON_DESCRIPTORS.map((d) => [d.glyph, d])
);

export type MatchMode = 'directional' | 'brightness' | 'dithered';
export type PalettePreset = 'full' | 'five' | 'contrast';
export type FitMode = 'cover' | 'contain';
export type OutputFormat = 'lines' | 'flat';
export type StageBackdrop = 'ink' | 'discord' | 'midnight' | 'paper';

export const PALETTE_SETS: Record<PalettePreset, MoonGlyph[]> = {
  full: ['🌑', '🌒', '🌓', '🌔', '🌕', '🌖', '🌗', '🌘'],
  five: ['🌑', '🌘', '🌗', '🌖', '🌕'],
  contrast: ['🌑', '🌗', '🌓', '🌕'],
};

export interface ConversionSettings {
  cols: number; // 1 to 1080
  rows: number; // 1 to 1080 (auto-synced when lockAspect is true)
  lockAspect: boolean;
  mode: MatchMode;
  palette: PalettePreset;
  brightness: number; // -100 to 100
  contrast: number; // -100 to 100
  edgeSharpness: number; // 0 to 100
  invert: boolean;
  fit: FitMode;
  useCrescentAccent: boolean;
  accentThreshold: number; // 20 to 95 (lower = more 🌙 highlights)
}

export const DEFAULT_SETTINGS: ConversionSettings = {
  cols: 16,
  rows: 16,
  lockAspect: true,
  mode: 'directional',
  palette: 'full',
  brightness: 0,
  contrast: 35,
  edgeSharpness: 85,
  invert: false,
  fit: 'cover',
  useCrescentAccent: true,
  accentThreshold: 55,
};

export type MoonGrid = MoonGlyph[][];

export function clampGridDim(value: number): number {
  if (!Number.isFinite(value)) return MIN_GRID_DIM;
  return Math.max(MIN_GRID_DIM, Math.min(MAX_GRID_DIM, Math.round(value)));
}

export function splitEmojiChars(input: string): MoonGlyph[] {
  const cleaned = input.replace(/\s+/g, '');
  return Array.from(cleaned) as MoonGlyph[];
}

export function parseFlatEmojiArt(input: string, cols: number): MoonGrid {
  const chars = splitEmojiChars(input);
  const rows: MoonGrid = [];
  for (let i = 0; i < chars.length; i += cols) {
    rows.push(chars.slice(i, i + cols));
  }
  return rows;
}

export function formatGridText(grid: MoonGrid, format: OutputFormat): string {
  if (format === 'flat') {
    let out = '';
    for (let r = 0; r < grid.length; r++) {
      out += grid[r].join('');
    }
    return out;
  }
  const lines = new Array<string>(grid.length);
  for (let r = 0; r < grid.length; r++) {
    lines[r] = grid[r].join('');
  }
  return lines.join('\n');
}

export function cloneGrid(grid: MoonGrid): MoonGrid {
  return grid.map((row) => [...row]);
}

export function computeRows(
  naturalWidth: number,
  naturalHeight: number,
  cols: number,
  _fit: FitMode
): number {
  if (naturalWidth <= 0 || naturalHeight <= 0) return clampGridDim(cols);
  const aspect = naturalHeight / naturalWidth;
  return clampGridDim(Math.round(cols * aspect));
}

function adjustTone(value: number, brightness: number, contrast: number, invert: boolean): number {
  const b = brightness / 200;
  const c = contrast >= 0 ? 1 + (contrast / 100) * 3.2 : 1 + (contrast / 100) * 0.75;
  let v = (value - 0.5 + b) * c + 0.5;
  if (v < 0) v = 0;
  if (v > 1) v = 1;
  return invert ? 1 - v : v;
}

function pickSubSampleFactor(cols: number, rows: number): number {
  const maxDim = Math.max(cols, rows);
  const total = cols * rows;
  if (maxDim <= 80 && total <= 6400) return 8;
  if (maxDim <= 180 && total <= 25000) return 4;
  if (maxDim <= 420 && total <= 120000) return 2;
  return 1;
}

/**
 * Samples an HTMLImageElement onto an offscreen canvas and maps each cell to a
 * moon emoji using directional 4-strip luminance vectors, scalar brightness,
 * or Floyd–Steinberg dithering. Supports grids up to 1080 × 1080 safely using
 * flat typed arrays and adaptive sub-sampling.
 */
export function imageToMoonGrid(
  img: HTMLImageElement,
  settings: ConversionSettings
): { grid: MoonGrid; rows: number; cols: number; previewDataUrl: string } {
  const cols = clampGridDim(settings.cols);
  const rows = settings.lockAspect
    ? computeRows(img.naturalWidth, img.naturalHeight, cols, settings.fit)
    : clampGridDim(settings.rows);

  const sub = pickSubSampleFactor(cols, rows);
  const sampleW = cols * sub;
  const sampleH = rows * sub;

  const canvas = document.createElement('canvas');
  canvas.width = sampleW;
  canvas.height = sampleH;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });

  if (!ctx) {
    return {
      grid: [['🌕']],
      rows: 1,
      cols: 1,
      previewDataUrl: '',
    };
  }

  ctx.fillStyle = settings.invert ? '#000000' : '#ffffff';
  ctx.fillRect(0, 0, sampleW, sampleH);

  const imgAspect = img.naturalWidth / Math.max(1, img.naturalHeight);
  const targetAspect = cols / Math.max(1, rows);

  let sx = 0;
  let sy = 0;
  let sw = img.naturalWidth;
  let sh = img.naturalHeight;
  let dx = 0;
  let dy = 0;
  let dw = sampleW;
  let dh = sampleH;

  if (settings.fit === 'cover') {
    if (imgAspect > targetAspect) {
      sw = img.naturalHeight * targetAspect;
      sx = (img.naturalWidth - sw) / 2;
    } else {
      sh = img.naturalWidth / targetAspect;
      sy = (img.naturalHeight - sh) / 2;
    }
  } else {
    if (imgAspect > targetAspect) {
      dh = sampleW / imgAspect;
      dy = (sampleH - dh) / 2;
    } else {
      dw = sampleH * imgAspect;
      dx = (sampleW - dw) / 2;
    }
  }

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = sub >= 2 ? 'high' : 'medium';
  ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);

  const data = ctx.getImageData(0, 0, sampleW, sampleH).data;
  const totalCells = rows * cols;
  const means = new Float32Array(totalCells);
  const stripsAll =
    settings.mode === 'directional' ? new Float32Array(totalCells * 4) : null;

  const brightness = settings.brightness;
  const contrast = settings.contrast;
  const invert = settings.invert;

  if (sub === 1) {
    // Fast 1:1 typed-array pass for ultra-dense grids up to 1080 × 1080
    for (let i = 0; i < totalCells; i++) {
      const idx = i * 4;
      const rawLum =
        (0.2126 * data[idx] + 0.7152 * data[idx + 1] + 0.0722 * data[idx + 2]) /
        255;
      means[i] = adjustTone(rawLum, brightness, contrast, invert);
    }

    if (stripsAll) {
      for (let r = 0; r < rows; r++) {
        const rowOff = r * cols;
        for (let c = 0; c < cols; c++) {
          const i = rowOff + c;
          const m = means[i];
          const ml = c > 0 ? means[i - 1] : m;
          const mr = c + 1 < cols ? means[i + 1] : m;
          const base = i * 4;
          stripsAll[base] = (ml + m) * 0.5;
          stripsAll[base + 1] = m;
          stripsAll[base + 2] = m;
          stripsAll[base + 3] = (m + mr) * 0.5;
        }
      }
    }
  } else {
    // Precompute circular weight mask & strip index for sub × sub cell
    const maskCount = sub * sub;
    const weights = new Float32Array(maskCount);
    const stripIndices = new Uint8Array(maskCount);
    for (let py = 0; py < sub; py++) {
      const ny = ((py + 0.5) / sub) * 2 - 1;
      for (let px = 0; px < sub; px++) {
        const nx = ((px + 0.5) / sub) * 2 - 1;
        const dist2 = nx * nx + ny * ny;
        const mIdx = py * sub + px;
        if (dist2 > 1.08) {
          weights[mIdx] = 0;
        } else {
          weights[mIdx] =
            dist2 <= 0.85 ? 1 : Math.max(0.2, 1 - (dist2 - 0.85) * 3.0);
        }
        stripIndices[mIdx] = Math.min(3, Math.floor((px / sub) * 4));
      }
    }

    for (let r = 0; r < rows; r++) {
      const rowCellOff = r * cols;
      const baseY = r * sub;
      for (let c = 0; c < cols; c++) {
        const cellIdx = rowCellOff + c;
        const baseX = c * sub;

        let totalW = 0;
        let totalLum = 0;
        let s0 = 0;
        let s1 = 0;
        let s2 = 0;
        let s3 = 0;
        let w0 = 0;
        let w1 = 0;
        let w2 = 0;
        let w3 = 0;

        for (let py = 0; py < sub; py++) {
          const gy = baseY + py;
          const rowPixOff = gy * sampleW;
          const mRowOff = py * sub;
          for (let px = 0; px < sub; px++) {
            const w = weights[mRowOff + px];
            if (w === 0) continue;
            const idx = (rowPixOff + baseX + px) * 4;
            const rawLum =
              (0.2126 * data[idx] +
                0.7152 * data[idx + 1] +
                0.0722 * data[idx + 2]) /
              255;
            const lum = adjustTone(rawLum, brightness, contrast, invert);
            const lw = lum * w;
            totalLum += lw;
            totalW += w;

            if (stripsAll) {
              const sIdx = stripIndices[mRowOff + px];
              if (sIdx === 0) {
                s0 += lw;
                w0 += w;
              } else if (sIdx === 1) {
                s1 += lw;
                w1 += w;
              } else if (sIdx === 2) {
                s2 += lw;
                w2 += w;
              } else {
                s3 += lw;
                w3 += w;
              }
            }
          }
        }

        const mean = totalW > 0 ? totalLum / totalW : 0;
        means[cellIdx] = mean;
        if (stripsAll) {
          const base = cellIdx * 4;
          stripsAll[base] = w0 > 0 ? s0 / w0 : mean;
          stripsAll[base + 1] = w1 > 0 ? s1 / w1 : mean;
          stripsAll[base + 2] = w2 > 0 ? s2 / w2 : mean;
          stripsAll[base + 3] = w3 > 0 ? s3 / w3 : mean;
        }
      }
    }
  }

  // Generate bounded preview image reflecting exact framing for the Compare slider
  const maxPreviewDim = 560;
  const previewScale = Math.min(maxPreviewDim / cols, maxPreviewDim / rows, 36);
  const previewW = Math.max(1, Math.round(cols * previewScale));
  const previewH = Math.max(1, Math.round(rows * previewScale));
  const previewCanvas = document.createElement('canvas');
  previewCanvas.width = previewW;
  previewCanvas.height = previewH;
  const pCtx = previewCanvas.getContext('2d');
  let previewDataUrl = '';
  if (pCtx) {
    pCtx.fillStyle = settings.invert ? '#000000' : '#ffffff';
    pCtx.fillRect(0, 0, previewW, previewH);
    if (settings.fit === 'cover') {
      pCtx.drawImage(img, sx, sy, sw, sh, 0, 0, previewW, previewH);
    } else {
      const pdx = (dx / sampleW) * previewW;
      const pdy = (dy / sampleH) * previewH;
      const pdw = (dw / sampleW) * previewW;
      const pdh = (dh / sampleH) * previewH;
      pCtx.drawImage(
        img,
        0,
        0,
        img.naturalWidth,
        img.naturalHeight,
        pdx,
        pdy,
        pdw,
        pdh
      );
    }
    previewDataUrl = previewCanvas.toDataURL('image/jpeg', 0.85);
  }

  const palette = PALETTE_SETS[settings.palette].map(
    (g) => DESCRIPTOR_BY_GLYPH.get(g)!
  );
  const grid: MoonGrid = new Array(rows);

  if (settings.mode === 'brightness') {
    const scalarPalette = getBrightnessScale(settings.palette);
    for (let r = 0; r < rows; r++) {
      const row = new Array<MoonGlyph>(cols);
      const off = r * cols;
      for (let c = 0; c < cols; c++) {
        row[c] = pickNearestScalar(means[off + c], scalarPalette);
      }
      grid[r] = row;
    }
  } else if (settings.mode === 'dithered') {
    const scalarPalette = getBrightnessScale(settings.palette);
    const buffer = new Float32Array(means);
    for (let r = 0; r < rows; r++) {
      const row = new Array<MoonGlyph>(cols);
      const off = r * cols;
      for (let c = 0; c < cols; c++) {
        const i = off + c;
        let oldVal = buffer[i];
        if (oldVal < 0) oldVal = 0;
        else if (oldVal > 1) oldVal = 1;
        const picked = pickNearestScalar(oldVal, scalarPalette);
        const newVal = DESCRIPTOR_BY_GLYPH.get(picked)?.mean ?? oldVal;
        row[c] = picked;
        const err = oldVal - newVal;
        if (c + 1 < cols) buffer[i + 1] += err * (7 / 16);
        if (r + 1 < rows) {
          const nextOff = i + cols;
          if (c > 0) buffer[nextOff - 1] += err * (3 / 16);
          buffer[nextOff] += err * (5 / 16);
          if (c + 1 < cols) buffer[nextOff + 1] += err * (1 / 16);
        }
      }
      grid[r] = row;
    }
  } else {
    // Directional 4-strip phase matching
    const edgeWeight = settings.edgeSharpness / 100;
    const meanWeight3 = (1.15 - edgeWeight * 0.75) * 3.0;
    const stripScale = 0.25 + edgeWeight * 1.15;
    const palLen = palette.length;
    const pGlyphs = palette.map((p) => p.glyph);
    const pMeans = palette.map((p) => p.mean);
    const pS0 = palette.map((p) => p.strips[0]);
    const pS1 = palette.map((p) => p.strips[1]);
    const pS2 = palette.map((p) => p.strips[2]);
    const pS3 = palette.map((p) => p.strips[3]);
    const pSolid = palette.map((p) => p.glyph === '🌑' || p.glyph === '🌕');

    for (let r = 0; r < rows; r++) {
      const row = new Array<MoonGlyph>(cols);
      const off = r * cols;
      for (let c = 0; c < cols; c++) {
        const cellIdx = off + c;
        const m = means[cellIdx];
        const b = cellIdx * 4;
        const s0 = stripsAll![b];
        const s1 = stripsAll![b + 1];
        const s2 = stripsAll![b + 2];
        const s3 = stripsAll![b + 3];
        const flatCell = Math.abs(s0 - s3) + Math.abs(s1 - s2) < 0.08;

        let bestGlyph = pGlyphs[0];
        let bestScore = Infinity;

        for (let i = 0; i < palLen; i++) {
          const md = m - pMeans[i];
          const d0 = s0 - pS0[i];
          const d1 = s1 - pS1[i];
          const d2 = s2 - pS2[i];
          const d3 = s3 - pS3[i];
          const stripErr = d0 * d0 + d1 * d1 + d2 * d2 + d3 * d3;
          const solidBonus = flatCell && pSolid[i] ? -0.02 : 0;

          const score =
            md * md * meanWeight3 + stripErr * stripScale + solidBonus;

          if (score < bestScore) {
            bestScore = score;
            bestGlyph = pGlyphs[i];
          }
        }
        row[c] = bestGlyph;
      }
      grid[r] = row;
    }
  }

  // Optional 🌙 crescent highlight pass for isolated bright glints / eyes in dark shapes
  if (settings.useCrescentAccent && rows >= 3 && cols >= 3) {
    const threshold = (100 - settings.accentThreshold) / 100;
    const glintMin = Math.max(
      0.18,
      Math.min(0.85, 0.22 + (settings.accentThreshold / 100) * 0.55)
    );
    const minDelta = Math.max(0.14, (1 - threshold) * 0.42);
    const darkNeighborCutoff = 0.32;

    for (let r = 1; r < rows - 1; r++) {
      const off = r * cols;
      for (let c = 1; c < cols - 1; c++) {
        const i = off + c;
        const center = means[i];
        if (center < glintMin || grid[r][c] === '🌑') continue;
        const left = means[i - 1];
        const right = means[i + 1];
        const up = means[i - cols];
        const down = means[i + cols];
        const neighborAvg = (left + right + up + down) * 0.25;

        let darkNeighbors = 0;
        if (left < darkNeighborCutoff) darkNeighbors++;
        if (right < darkNeighborCutoff) darkNeighbors++;
        if (up < darkNeighborCutoff) darkNeighbors++;
        if (down < darkNeighborCutoff) darkNeighbors++;

        if (darkNeighbors >= 2 && center - neighborAvg >= minDelta) {
          grid[r][c] = '🌙';
        }
      }
    }
  }

  return { grid, rows, cols, previewDataUrl };
}

function getBrightnessScale(palette: PalettePreset): MoonDescriptor[] {
  const ordered: MoonGlyph[] =
    palette === 'contrast'
      ? ['🌑', '🌗', '🌕']
      : ['🌑', '🌘', '🌗', '🌖', '🌕'];
  return ordered.map((g) => DESCRIPTOR_BY_GLYPH.get(g)!);
}

function pickNearestScalar(value: number, scale: MoonDescriptor[]): MoonGlyph {
  let best = scale[0].glyph;
  let bestDist = Infinity;
  for (let i = 0; i < scale.length; i++) {
    const dist = Math.abs(value - scale[i].mean);
    if (dist < bestDist) {
      bestDist = dist;
      best = scale[i].glyph;
    }
  }
  return best;
}

export function getStageBackdropHex(backdrop: StageBackdrop): string {
  switch (backdrop) {
    case 'discord':
      return '#313338';
    case 'midnight':
      return '#050608';
    case 'paper':
      return '#F5F2EA';
    case 'ink':
    default:
      return '#13161E';
  }
}

const spriteCache = new Map<string, Map<MoonGlyph, HTMLCanvasElement>>();

/**
 * Returns a cached map of pre-rendered moon emoji sprites at the requested tile
 * size so large grids (up to 1080 × 1080) blit smoothly via drawImage instead
 * of calling fillText a million times.
 */
export function getMoonSpriteAtlas(tileSize: number): Map<MoonGlyph, HTMLCanvasElement> {
  const clamped = Math.max(4, Math.min(72, Math.round(tileSize)));
  const key = String(clamped);
  const existing = spriteCache.get(key);
  if (existing) return existing;

  const atlas = new Map<MoonGlyph, HTMLCanvasElement>();
  for (const desc of MOON_DESCRIPTORS) {
    const c = document.createElement('canvas');
    c.width = clamped;
    c.height = clamped;
    const ctx = c.getContext('2d');
    if (ctx) {
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `${Math.round(clamped * 0.88)}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;
      ctx.fillText(desc.glyph, clamped / 2, clamped / 2 + clamped * 0.04);
    }
    atlas.set(desc.glyph, c);
  }
  spriteCache.set(key, atlas);
  return atlas;
}

function drawMoonGridToCanvas(
  ctx: CanvasRenderingContext2D,
  grid: MoonGrid,
  originX: number,
  originY: number,
  cellSize: number,
  gap: number
): void {
  const rows = grid.length;
  const cols = grid[0]?.length ?? 1;

  if (cellSize < 4) {
    // Ultra-dense fast path: fill crisp procedural tonal pixels for each moon phase
    const w = Math.max(1, Math.round(cols * cellSize));
    const h = Math.max(1, Math.round(rows * cellSize));
    const imgData = ctx.createImageData(w, h);
    const out = imgData.data;

    // Warm lunar yellow (#F5D76E) vs dark moon slate (#2A2E3A)
    const lr = 245, lg = 215, lb = 110;
    const dr = 42, dg = 46, db = 58;

    const shadeByGlyph = new Map<MoonGlyph, [number, number, number, number]>();
    for (const d of MOON_DESCRIPTORS) {
      shadeByGlyph.set(d.glyph, d.strips);
    }

    for (let py = 0; py < h; py++) {
      const r = Math.min(rows - 1, Math.floor((py / h) * rows));
      const row = grid[r];
      const rowOff = py * w * 4;
      for (let px = 0; px < w; px++) {
        const fc = (px / w) * cols;
        const c = Math.min(cols - 1, Math.floor(fc));
        const fx = fc - c;
        const strips = shadeByGlyph.get(row[c]);
        const sIdx = Math.min(3, Math.floor(fx * 4));
        const t = strips ? strips[sIdx] : 0.5;
        const pIdx = rowOff + px * 4;
        out[pIdx] = Math.round(dr + (lr - dr) * t);
        out[pIdx + 1] = Math.round(dg + (lg - dg) * t);
        out[pIdx + 2] = Math.round(db + (lb - db) * t);
        out[pIdx + 3] = 255;
      }
    }
    ctx.putImageData(imgData, Math.round(originX), Math.round(originY));
    return;
  }

  const atlas = getMoonSpriteAtlas(cellSize);
  const step = cellSize + gap;
  for (let r = 0; r < rows; r++) {
    const row = grid[r];
    const y = originY + r * step;
    for (let c = 0; c < cols; c++) {
      const sprite = atlas.get(row[c]);
      if (sprite) {
        ctx.drawImage(sprite, originX + c * step, y, cellSize, cellSize);
      }
    }
  }
}

/**
 * Renders a moon grid onto an existing canvas element, sized cleanly to fit the
 * viewport without crashing browser canvas limits.
 */
export function renderMoonGridPreviewCanvas(
  canvas: HTMLCanvasElement,
  grid: MoonGrid,
  backdrop: StageBackdrop,
  maxDisplayDim = 760
): void {
  const rows = grid.length;
  const cols = grid[0]?.length ?? 1;
  const maxSide = Math.max(cols, rows);
  const scale = maxDisplayDim / Math.max(1, maxSide);
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  // Target CSS display dimensions preserving exact aspect ratio
  const cssW = Math.max(160, Math.round(cols * Math.min(scale, 34)));
  const cssH = Math.max(60, Math.round(rows * Math.min(scale, 34)));

  const drawW = Math.max(cols >= 400 ? cols : Math.round(cssW * dpr), 1);
  const drawH = Math.max(rows >= 400 ? rows : Math.round(cssH * dpr), 1);
  const cappedScale = Math.min(1, 2048 / Math.max(drawW, drawH));
  const finalW = Math.max(1, Math.round(drawW * cappedScale));
  const finalH = Math.max(1, Math.round(drawH * cappedScale));

  canvas.width = finalW;
  canvas.height = finalH;
  canvas.style.width = `${cssW}px`;
  canvas.style.height = `${cssH}px`;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.fillStyle = getStageBackdropHex(backdrop);
  ctx.fillRect(0, 0, finalW, finalH);

  const cellSize = finalW / cols;
  drawMoonGridToCanvas(ctx, grid, 0, 0, cellSize, 0);
}

/**
 * Renders the moon emoji grid onto a high-resolution PNG card for downloading
 * and sharing. Automatically caps dimensions to stay safely within browser
 * canvas limits even for 1080 × 1080 grids.
 */
export function exportGridToPng(
  grid: MoonGrid,
  backdrop: StageBackdrop,
  filename = 'lunatype-moon-art.png'
): void {
  const rows = grid.length;
  const cols = grid[0]?.length ?? 1;
  const maxDim = Math.max(cols, rows);
  const MAX_CANVAS_PX = 4096;

  const isUltraDense = maxDim > 260;
  const padding = isUltraDense ? 0 : Math.max(16, Math.round(Math.min(72, 1200 / maxDim) * 0.9));
  const rawCell = isUltraDense
    ? MAX_CANVAS_PX / maxDim
    : Math.max(4, Math.min(72, Math.floor((MAX_CANVAS_PX - padding * 2) / maxDim)));
  const gap = rawCell >= 18 ? Math.round(rawCell * 0.06) : 0;

  const width = Math.max(
    1,
    Math.min(MAX_CANVAS_PX, Math.round(padding * 2 + cols * rawCell + (cols - 1) * gap))
  );
  const height = Math.max(
    1,
    Math.min(MAX_CANVAS_PX, Math.round(padding * 2 + rows * rawCell + (rows - 1) * gap))
  );

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.fillStyle = getStageBackdropHex(backdrop);
  ctx.fillRect(0, 0, width, height);

  drawMoonGridToCanvas(ctx, grid, padding, padding, rawCell, gap);

  canvas.toBlob((blob) => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.download = filename;
    link.href = url;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }, 'image/png');
}
