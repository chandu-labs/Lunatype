import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Code2 } from 'lucide-react';
import { Analytics } from '@vercel/analytics/react';
import { Header } from './components/Header';
import { MoonStage, StageMode } from './components/MoonStage';
import { ControlsPanel } from './components/ControlsPanel';
import { GallerySection } from './components/GallerySection';
import { PaletteSection } from './components/PaletteSection';
import {
  CLASSIC_CAT_GRID,
  CLASSIC_CAT_RAW,
  SAMPLE_PRESETS,
  SamplePreset,
} from './data/samples';
import {
  DOM_GRID_CELL_LIMIT,
  ConversionSettings,
  DEFAULT_SETTINGS,
  MoonGlyph,
  MoonGrid,
  OutputFormat,
  StageBackdrop,
  cloneGrid,
  computeRows,
  exportGridToPng,
  formatGridText,
  imageToMoonGrid,
} from './lib/moonEngine';

// Replace with your public GitHub repository URL
const SOURCE_CODE_URL = 'https://github.com/chandu-labs/Lunatype';

const INITIAL_SAMPLE = SAMPLE_PRESETS[0];

export default function App() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const loadedImageRef = useRef<HTMLImageElement | null>(null);
  const objectUrlRef = useRef<string | null>(null);

  const [settings, setSettings] = useState<ConversionSettings>(
    INITIAL_SAMPLE.settings
  );
  const [sourceUrl, setSourceUrl] = useState<string>(INITIAL_SAMPLE.src);
  const [sourceName, setSourceName] = useState<string>(INITIAL_SAMPLE.title);
  const [activeSampleId, setActiveSampleId] = useState<string | null>(
    INITIAL_SAMPLE.id
  );
  const [isClassicPreset, setIsClassicPreset] = useState<boolean>(false);
  const [stageMode, setStageMode] = useState<StageMode>('art');
  const [outputFormat, setOutputFormat] = useState<OutputFormat>('lines');
  const [backdrop, setBackdrop] = useState<StageBackdrop>('ink');
  const [activeBrush, setActiveBrush] = useState<MoonGlyph>('🌙');
  const [copied, setCopied] = useState(false);
  const [classicCopied, setClassicCopied] = useState(false);

  const [autoGrid, setAutoGrid] = useState<MoonGrid>(CLASSIC_CAT_GRID);
  const [previewDataUrl, setPreviewDataUrl] = useState<string | null>(null);
  const [manualGrid, setManualGrid] = useState<MoonGrid | null>(null);
  const [undoStack, setUndoStack] = useState<MoonGrid[]>([]);
  const [imageVersion, setImageVersion] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isRendering, setIsRendering] = useState(false);

  // Load current image URL into an HTMLImageElement for fast synchronous re-conversion
  useEffect(() => {
    let cancelled = false;
    const img = new Image();
    try {
      const parsed = new URL(sourceUrl, window.location.href);
      if (parsed.origin !== window.location.origin && /^https?:$/.test(parsed.protocol)) {
        img.crossOrigin = 'anonymous';
      }
    } catch {
      // Relative or blob URL — leave crossOrigin unset
    }
    img.onload = () => {
      if (cancelled) return;
      loadedImageRef.current = img;
      setErrorMsg(null);
      setImageVersion((v) => v + 1);
    };
    img.onerror = () => {
      if (cancelled) return;
      setErrorMsg('Could not read that image. Try a PNG, JPEG, or WebP file.');
    };
    img.src = sourceUrl;

    return () => {
      cancelled = true;
    };
  }, [sourceUrl]);

  // Clean up object URLs on unmount
  useEffect(() => {
    return () => {
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
      }
    };
  }, []);

  // Compute effective row count immediately for responsive controls
  const computedRows = useMemo(() => {
    if (isClassicPreset) return CLASSIC_CAT_GRID.length;
    if (!settings.lockAspect) return settings.rows;
    const img = loadedImageRef.current;
    if (!img || imageVersion === 0) return settings.cols;
    return computeRows(img.naturalWidth, img.naturalHeight, settings.cols, settings.fit);
  }, [isClassicPreset, settings.lockAspect, settings.rows, settings.cols, settings.fit, imageVersion]);

  // Exit Paint mode automatically if grid grows past the DOM cell limit
  useEffect(() => {
    if (settings.cols * computedRows > DOM_GRID_CELL_LIMIT && stageMode === 'paint') {
      setStageMode('art');
    }
  }, [settings.cols, computedRows, stageMode]);

  // Recompute emoji grid whenever image or settings change (debounced for very large grids)
  useEffect(() => {
    const img = loadedImageRef.current;
    if (!img || imageVersion === 0) return;

    const estimatedRows = settings.lockAspect
      ? computeRows(img.naturalWidth, img.naturalHeight, settings.cols, settings.fit)
      : settings.rows;
    const estimatedCells = settings.cols * estimatedRows;

    if (estimatedCells <= 15000) {
      const result = imageToMoonGrid(img, settings);
      setAutoGrid(result.grid);
      setPreviewDataUrl(result.previewDataUrl);
      setIsRendering(false);
      return;
    }

    setIsRendering(true);
    const timer = window.setTimeout(() => {
      const result = imageToMoonGrid(img, settings);
      setAutoGrid(result.grid);
      setPreviewDataUrl(result.previewDataUrl);
      setIsRendering(false);
    }, 150);

    return () => window.clearTimeout(timer);
  }, [settings, imageVersion]);

  const activeGrid = useMemo(() => {
    if (manualGrid) return manualGrid;
    if (isClassicPreset) return CLASSIC_CAT_GRID;
    return autoGrid;
  }, [manualGrid, isClassicPreset, autoGrid]);

  const handleFileSelected = useCallback((file: File) => {
    if (!file.type.startsWith('image/')) {
      setErrorMsg('Please choose a valid image file (PNG, JPG, WebP, or GIF).');
      return;
    }
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
    }
    const nextUrl = URL.createObjectURL(file);
    objectUrlRef.current = nextUrl;

    setErrorMsg(null);
    setActiveSampleId(null);
    setIsClassicPreset(false);
    setManualGrid(null);
    setUndoStack([]);
    setSourceUrl(nextUrl);
    setSourceName(file.name.replace(/\.[^.]+$/, '') || 'Uploaded image');
    if (stageMode === 'paint') {
      setStageMode('art');
    }
  }, [stageMode]);

  // Support pasting screenshots/images anywhere on the page (Ctrl+V / Cmd+V)
  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        if (item.type.startsWith('image/')) {
          const blob = item.getAsFile();
          if (blob) {
            handleFileSelected(blob);
            break;
          }
        }
      }
    };
    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [handleFileSelected]);

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleSettingsChange = (patch: Partial<ConversionSettings>) => {
    if (isClassicPreset) {
      setIsClassicPreset(false);
    }
    setManualGrid(null);
    setUndoStack([]);
    setSettings((prev) => ({ ...prev, ...patch }));
  };

  const handleResetSettings = () => {
    setManualGrid(null);
    setUndoStack([]);
    setIsClassicPreset(false);
    const matchedSample = SAMPLE_PRESETS.find((s) => s.id === activeSampleId);
    setSettings(matchedSample ? matchedSample.settings : DEFAULT_SETTINGS);
  };

  const handleSelectSample = (sample: SamplePreset) => {
    setErrorMsg(null);
    setIsClassicPreset(false);
    setActiveSampleId(sample.id);
    setSourceUrl(sample.src);
    setSourceName(sample.title);
    setSettings(sample.settings);
    setManualGrid(null);
    setUndoStack([]);
    setStageMode('art');
    document.getElementById('studio')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleLoadClassicCat = () => {
    setErrorMsg(null);
    setIsClassicPreset(true);
    setManualGrid(null);
    setUndoStack([]);
    setSourceName('Classic Moon Cat');
    setStageMode('art');
    document.getElementById('studio')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleBeginPaintStroke = () => {
    setUndoStack((prev) => [...prev.slice(-24), cloneGrid(activeGrid)]);
  };

  const handlePaintCell = (row: number, col: number, glyph: MoonGlyph) => {
    setManualGrid((prev) => {
      const base = prev ? cloneGrid(prev) : cloneGrid(activeGrid);
      if (base[row] && col >= 0 && col < base[row].length) {
        if (base[row][col] === glyph) return prev ?? base;
        base[row][col] = glyph;
      }
      return base;
    });
  };

  const handleUndo = () => {
    setUndoStack((prev) => {
      if (prev.length === 0) return prev;
      const last = prev[prev.length - 1];
      setManualGrid(last);
      return prev.slice(0, -1);
    });
  };

  const handleClearEdits = () => {
    setManualGrid(null);
    setUndoStack([]);
  };

  const copyString = async (text: string, onDone: (flag: boolean) => void) => {
    try {
      await navigator.clipboard.writeText(text);
      onDone(true);
      window.setTimeout(() => onDone(false), 1800);
    } catch {
      // Fallback textarea copy
      const el = document.createElement('textarea');
      el.value = text;
      el.style.position = 'fixed';
      el.style.opacity = '0';
      document.body.appendChild(el);
      el.select();
      try {
        document.execCommand('copy');
        onDone(true);
        window.setTimeout(() => onDone(false), 1800);
      } finally {
        document.body.removeChild(el);
      }
    }
  };

  const handleCopyText = () => {
    copyString(formatGridText(activeGrid, outputFormat), setCopied);
  };

  const handleCopyClassicCat = () => {
    copyString(CLASSIC_CAT_RAW, setClassicCopied);
  };

  const handleDownloadPng = () => {
    const safeSlug = sourceName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'moon-art';
    exportGridToPng(activeGrid, backdrop, `lunatype-${safeSlug}.png`);
  };

  const handleDownloadTxt = () => {
    const text = formatGridText(activeGrid, outputFormat);
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const safeSlug = sourceName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'moon-art';
    link.download = `lunatype-${safeSlug}.txt`;
    link.href = url;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleSelectBrushFromPalette = (glyph: MoonGlyph) => {
    setActiveBrush(glyph);
    setStageMode('paint');
    document.getElementById('studio')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#0B0D12] text-[#ECEAE2]">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFileSelected(file);
          e.target.value = '';
        }}
      />

      <Header onUploadClick={handleUploadClick} />

      <main>
        {/* Hero & Studio Workbench */}
        <section id="studio" className="mx-auto max-w-[1280px] px-6 pt-10 pb-16 sm:pt-12">
          <div className="mb-8 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <h1 className="font-display text-[clamp(2rem,3.6vw,3.1rem)] font-semibold leading-[1.08] tracking-tight text-[#ECEAE2]">
                Images as moon phase art
              </h1>
              <p className="mt-2.5 text-sm leading-relaxed text-[#9BA3B4] sm:text-base">
                Convert portraits, silhouettes, and icons into crisp directional moon emoji grids—ready to paste, paint, or export as PNG.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs text-[#9BA3B4] shrink-0">
              <span>Runs in your browser</span>
              <span aria-hidden="true">·</span>
              <span>No uploads leave your device</span>
            </div>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="mb-6 rounded-xl border border-[#7C3F3F] bg-[#241517] px-4 py-3 text-sm text-[#F5C6C6]"
            >
              {errorMsg}
            </div>
          )}

          <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
            <MoonStage
              grid={activeGrid}
              sourceLabel={sourceName}
              previewDataUrl={isClassicPreset ? null : previewDataUrl}
              stageMode={stageMode}
              onStageModeChange={setStageMode}
              outputFormat={outputFormat}
              onOutputFormatChange={setOutputFormat}
              backdrop={backdrop}
              onBackdropChange={setBackdrop}
              activeBrush={activeBrush}
              onActiveBrushChange={setActiveBrush}
              onPaintCell={handlePaintCell}
              onBeginPaintStroke={handleBeginPaintStroke}
              canUndo={undoStack.length > 0}
              hasManualEdits={manualGrid !== null}
              onUndo={handleUndo}
              onClearEdits={handleClearEdits}
              onDownloadPng={handleDownloadPng}
              onDownloadTxt={handleDownloadTxt}
              onCopyText={handleCopyText}
              copied={copied}
              isRendering={isRendering}
            />

            <ControlsPanel
              settings={settings}
              onChange={handleSettingsChange}
              onReset={handleResetSettings}
              onFileSelected={handleFileSelected}
              onUploadClick={handleUploadClick}
              sourcePreviewUrl={isClassicPreset ? null : sourceUrl}
              sourceName={sourceName}
              isClassicPreset={isClassicPreset}
              computedRows={computedRows}
              onRestoreAutoFromImage={() => {
                setIsClassicPreset(false);
                setManualGrid(null);
                setUndoStack([]);
              }}
            />
          </div>
        </section>

        <GallerySection
          samples={SAMPLE_PRESETS}
          activeSampleId={activeSampleId}
          isClassicActive={isClassicPreset}
          onSelectSample={handleSelectSample}
          onLoadClassicCat={handleLoadClassicCat}
          onCopyClassicCat={handleCopyClassicCat}
          classicCopied={classicCopied}
        />

        <PaletteSection
          activeBrush={activeBrush}
          onSelectBrush={handleSelectBrushFromPalette}
        />
      </main>

      <footer className="border-t border-[#262B38] py-10">
        <div className="mx-auto flex max-w-[1280px] flex-col gap-6 px-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="max-w-lg text-xs leading-relaxed text-[#9BA3B4]">
              Privacy: Lunatype does not store, upload, or track any data. Your images stay on your device and are processed entirely in your browser.
            </p>

            <div className="flex items-center gap-4 shrink-0">
              <a
                href={SOURCE_CODE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[38px] items-center gap-2 rounded-lg border border-[#262B38] bg-[#13161E] px-3.5 py-2 text-xs font-medium text-[#ECEAE2] whitespace-nowrap shrink-0 transition-colors hover:border-[#F5E6A3]/60 hover:bg-[#1B1F2A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5E6A3]"
              >
                <Code2 className="h-3.5 w-3.5 text-[#F5E6A3]" aria-hidden="true" />
                Source Code
              </a>
              <a
                href="#studio"
                className="text-xs text-[#9BA3B4] whitespace-nowrap shrink-0 transition-colors hover:text-[#ECEAE2]"
              >
                Back to top
              </a>
            </div>
          </div>

          <div className="border-t border-[#262B38]/60 pt-5 text-center text-xs text-[#9BA3B4]">
            Made with <span className="font-emoji" aria-hidden="true">🌙</span> by Mahathir using Google AI Studio.
          </div>
        </div>
      </footer>
      <Analytics />
    </div>
  );
}
