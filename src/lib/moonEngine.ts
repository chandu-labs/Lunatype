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
  cols: number;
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

export interface CellSample {
  mean: number;
  strips: [number, number, number, number];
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
    return grid.map((row) => row.join('')).join('');
  }
  return grid.map((row) => row.join('')).join('\n');
}

export function cloneGrid(grid: MoonGrid): MoonGrid {
  return grid.map((row) => [...row]);
}

export function computeRows(
  naturalWidth: number,
  naturalHeight: number,
  cols: number,
  fit: FitMode
): number {
  if (fit === 'cover' && naturalWidth === 0) return cols;
  const aspect = naturalHeight / Math.max(1, naturalWidth);
  const clampedAspect = Math.max(0.45, Math.min(2.0, aspect));
  return Math.max(6, Math.min(48, Math.round(cols * clampedAspect)));
}

function adjustTone(value: number, brightness: number, contrast: number, invert: boolean): number {
  // brightness: -100..100 -> -0.5..0.5
  const b = brightness / 200;
  // contrast: -100..100 -> multiplier
  const c = contrast >= 0 ? 1 + (contrast / 100) * 3.2 : 1 + (contrast / 100) * 0.75;
  let v = (value - 0.5 + b) * c + 0.5;
  if (v < 0) v = 0;
  if (v > 1) v = 1;
  return invert ? 1 - v : v;
}

/**
 * Samples an HTMLImageElement onto a high-resolution offscreen canvas and
 * extracts circular-masked 4-strip luminance vectors for each emoji cell.
 */
export function imageToMoonGrid(
  img: HTMLImageElement,
  settings: ConversionSettings
): { grid: MoonGrid; rows: number; cols: number; previewDataUrl: string } {
  const cols = Math.max(6, Math.min(48, Math.round(settings.cols)));
  const rows = computeRows(img.naturalWidth, img.naturalHeight, cols, settings.fit);

  const sub = 8; // 8x8 sub-pixels per moon cell for clean circular & edge sampling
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

  // Fill transparent PNG backgrounds appropriately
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
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);

  const imgData = ctx.getImageData(0, 0, sampleW, sampleH);
  const data = imgData.data;

  // Compute circular-masked 4-strip luminance vectors
  const samples: CellSample[][] = [];

  for (let r = 0; r < rows; r++) {
    const rowSamples: CellSample[] = [];
    for (let c = 0; c < cols; c++) {
      let totalW = 0;
      let totalLum = 0;
      const stripSum = [0, 0, 0, 0];
      const stripW = [0, 0, 0, 0];

      for (let py = 0; py < sub; py++) {
        const ny = ((py + 0.5) / sub) * 2 - 1;
        for (let px = 0; px < sub; px++) {
          const nx = ((px + 0.5) / sub) * 2 - 1;
          const dist2 = nx * nx + ny * ny;
          // Gentle circular falloff matching round moon glyphs
          if (dist2 > 1.08) continue;
          const w = dist2 <= 0.85 ? 1 : Math.max(0.2, 1 - (dist2 - 0.85) * 3.0);

          const gx = c * sub + px;
          const gy = r * sub + py;
          const idx = (gy * sampleW + gx) * 4;
          const rawLum = (0.2126 * data[idx] + 0.7152 * data[idx + 1] + 0.0722 * data[idx + 2]) / 255;
          const lum = adjustTone(rawLum, settings.brightness, settings.contrast, settings.invert);

          totalLum += lum * w;
          totalW += w;

          const stripIdx = Math.min(3, Math.floor((px / sub) * 4));
          stripSum[stripIdx] += lum * w;
          stripW[stripIdx] += w;
        }
      }

      const mean = totalW > 0 ? totalLum / totalW : 0;
      const strips: [number, number, number, number] = [
        stripW[0] > 0 ? stripSum[0] / stripW[0] : mean,
        stripW[1] > 0 ? stripSum[1] / stripW[1] : mean,
        stripW[2] > 0 ? stripSum[2] / stripW[2] : mean,
        stripW[3] > 0 ? stripSum[3] / stripW[3] : mean,
      ];

      rowSamples.push({ mean, strips });
    }
    samples.push(rowSamples);
  }

  // Generate crisp preview image reflecting exact framing for the Compare slider
  const previewCanvas = document.createElement('canvas');
  previewCanvas.width = Math.min(560, cols * 36);
  previewCanvas.height = Math.round((previewCanvas.width * rows) / cols);
  const pCtx = previewCanvas.getContext('2d');
  let previewDataUrl = '';
  if (pCtx) {
    pCtx.fillStyle = settings.invert ? '#000000' : '#ffffff';
    pCtx.fillRect(0, 0, previewCanvas.width, previewCanvas.height);
    if (settings.fit === 'cover') {
      pCtx.drawImage(img, sx, sy, sw, sh, 0, 0, previewCanvas.width, previewCanvas.height);
    } else {
      const pdx = (dx / sampleW) * previewCanvas.width;
      const pdy = (dy / sampleH) * previewCanvas.height;
      const pdw = (dw / sampleW) * previewCanvas.width;
      const pdh = (dh / sampleH) * previewCanvas.height;
      pCtx.drawImage(img, 0, 0, img.naturalWidth, img.naturalHeight, pdx, pdy, pdw, pdh);
    }
    previewDataUrl = previewCanvas.toDataURL('image/jpeg', 0.88);
  }

  const palette = PALETTE_SETS[settings.palette].map((g) => DESCRIPTOR_BY_GLYPH.get(g)!);
  const grid: MoonGrid = [];

  if (settings.mode === 'brightness') {
    const scalarPalette = getBrightnessScale(settings.palette);
    for (let r = 0; r < rows; r++) {
      const row: MoonGlyph[] = [];
      for (let c = 0; c < cols; c++) {
        row.push(pickNearestScalar(samples[r][c].mean, scalarPalette));
      }
      grid.push(row);
    }
  } else if (settings.mode === 'dithered') {
    const scalarPalette = getBrightnessScale(settings.palette);
    const buffer = samples.map((row) => row.map((cell) => cell.mean));
    for (let r = 0; r < rows; r++) {
      const row: MoonGlyph[] = [];
      for (let c = 0; c < cols; c++) {
        const oldVal = Math.max(0, Math.min(1, buffer[r][c]));
        const picked = pickNearestScalar(oldVal, scalarPalette);
        const newVal = DESCRIPTOR_BY_GLYPH.get(picked)?.mean ?? oldVal;
        row.push(picked);
        const err = oldVal - newVal;
        if (c + 1 < cols) buffer[r][c + 1] += err * (7 / 16);
        if (r + 1 < rows) {
          if (c > 0) buffer[r + 1][c - 1] += err * (3 / 16);
          buffer[r + 1][c] += err * (5 / 16);
          if (c + 1 < cols) buffer[r + 1][c + 1] += err * (1 / 16);
        }
      }
      grid.push(row);
    }
  } else {
    // Directional 4-strip phase matching
    const edgeWeight = settings.edgeSharpness / 100;
    const meanWeight = 1.15 - edgeWeight * 0.75;

    for (let r = 0; r < rows; r++) {
      const row: MoonGlyph[] = [];
      for (let c = 0; c < cols; c++) {
        const cell = samples[r][c];
        let bestGlyph: MoonGlyph = palette[0].glyph;
        let bestScore = Infinity;

        for (let i = 0; i < palette.length; i++) {
          const desc = palette[i];
          const meanDiff = cell.mean - desc.mean;
          let stripErr = 0;
          for (let s = 0; s < 4; s++) {
            const d = cell.strips[s] - desc.strips[s];
            stripErr += d * d;
          }
          // Slightly encourage pure solid moons when cell variance is very flat
          const variance =
            Math.abs(cell.strips[0] - cell.strips[3]) +
            Math.abs(cell.strips[1] - cell.strips[2]);
          const solidBonus =
            variance < 0.08 && (desc.glyph === '🌑' || desc.glyph === '🌕') ? -0.02 : 0;

          const score =
            meanDiff * meanDiff * meanWeight * 3.0 +
            stripErr * (0.25 + edgeWeight * 1.15) +
            solidBonus;

          if (score < bestScore) {
            bestScore = score;
            bestGlyph = desc.glyph;
          }
        }
        row.push(bestGlyph);
      }
      grid.push(row);
    }
  }

  // Optional 🌙 crescent highlight pass for isolated bright glints / eyes in dark shapes
  if (settings.useCrescentAccent) {
    const threshold = (100 - settings.accentThreshold) / 100; // lower slider = stricter
    const glintMin = Math.max(0.18, Math.min(0.85, 0.22 + (settings.accentThreshold / 100) * 0.55));
    const darkNeighborCutoff = 0.32;

    for (let r = 1; r < rows - 1; r++) {
      for (let c = 1; c < cols - 1; c++) {
        const center = samples[r][c].mean;
        const left = samples[r][c - 1].mean;
        const right = samples[r][c + 1].mean;
        const up = samples[r - 1][c].mean;
        const down = samples[r + 1][c].mean;
        const neighborAvg = (left + right + up + down) / 4;

        // Detect bright eye/glint inside a dark silhouette
        const darkNeighbors = [left, right, up, down].filter((n) => n < darkNeighborCutoff).length;
        if (
          darkNeighbors >= 2 &&
          center >= glintMin &&
          center - neighborAvg >= Math.max(0.14, (1 - threshold) * 0.42) &&
          grid[r][c] !== '🌑'
        ) {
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
      : palette === 'five'
        ? ['🌑', '🌘', '🌗', '🌖', '🌕']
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

/**
 * Renders the moon emoji grid onto a high-resolution PNG card for downloading
 * and sharing on social platforms.
 */
export function exportGridToPng(
  grid: MoonGrid,
  backdrop: StageBackdrop,
  filename = 'lunatype-moon-art.png'
): void {
  const rows = grid.length;
  const cols = grid[0]?.length ?? 1;
  const cellSize = Math.max(36, Math.min(72, Math.floor(1200 / Math.max(cols, rows))));
  const padding = Math.round(cellSize * 0.9);
  const gap = Math.round(cellSize * 0.06);

  const width = padding * 2 + cols * cellSize + (cols - 1) * gap;
  const height = padding * 2 + rows * cellSize + (rows - 1) * gap;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.fillStyle = getStageBackdropHex(backdrop);
  ctx.fillRect(0, 0, width, height);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `${Math.round(cellSize * 0.88)}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const glyph = grid[r][c];
      const x = padding + c * (cellSize + gap) + cellSize / 2;
      const y = padding + r * (cellSize + gap) + cellSize / 2 + cellSize * 0.04;
      ctx.fillText(glyph, x, y);
    }
  }

  const link = document.createElement('a');
  link.download = filename;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
