import { useEffect, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Image as ImageIcon,
  Paintbrush,
  RotateCcw,
  SplitSquareHorizontal,
  Undo2,
} from 'lucide-react';
import {
  DOM_GRID_CELL_LIMIT,
  MOON_DESCRIPTORS,
  MoonGlyph,
  MoonGrid,
  OutputFormat,
  StageBackdrop,
  TEXT_PREVIEW_CELL_LIMIT,
  formatGridText,
  getStageBackdropHex,
  renderMoonGridPreviewCanvas,
} from '../lib/moonEngine';

export type StageMode = 'art' | 'compare' | 'paint';

interface MoonStageProps {
  grid: MoonGrid;
  sourceLabel: string;
  previewDataUrl: string | null;
  stageMode: StageMode;
  onStageModeChange: (mode: StageMode) => void;
  outputFormat: OutputFormat;
  onOutputFormatChange: (format: OutputFormat) => void;
  backdrop: StageBackdrop;
  onBackdropChange: (backdrop: StageBackdrop) => void;
  activeBrush: MoonGlyph;
  onActiveBrushChange: (glyph: MoonGlyph) => void;
  onPaintCell: (row: number, col: number, glyph: MoonGlyph) => void;
  onBeginPaintStroke: () => void;
  canUndo: boolean;
  hasManualEdits: boolean;
  onUndo: () => void;
  onClearEdits: () => void;
  onDownloadPng: () => void;
  onDownloadTxt: () => void;
  onCopyText: () => void;
  copied: boolean;
  isRendering?: boolean;
}

const BACKDROP_OPTIONS: { id: StageBackdrop; label: string }[] = [
  { id: 'ink', label: 'Ink' },
  { id: 'discord', label: 'Slate' },
  { id: 'midnight', label: 'Black' },
  { id: 'paper', label: 'Paper' },
];

export function MoonStage({
  grid,
  sourceLabel,
  previewDataUrl,
  stageMode,
  onStageModeChange,
  outputFormat,
  onOutputFormatChange,
  backdrop,
  onBackdropChange,
  activeBrush,
  onActiveBrushChange,
  onPaintCell,
  onBeginPaintStroke,
  canUndo,
  hasManualEdits,
  onUndo,
  onClearEdits,
  onDownloadPng,
  onDownloadTxt,
  onCopyText,
  copied,
  isRendering = false,
}: MoonStageProps) {
  const [splitPos, setSplitPos] = useState(50);
  const [isPainting, setIsPainting] = useState(false);
  const [hoveredCell, setHoveredCell] = useState<{ r: number; c: number; g: MoonGlyph } | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const compareRef = useRef<HTMLDivElement>(null);
  const previewCanvasRef = useRef<HTMLCanvasElement>(null);
  const isDraggingSplit = useRef(false);

  const rows = grid.length;
  const cols = grid[0]?.length ?? 1;
  const totalGlyphs = rows * cols;
  const useCanvasRenderer = totalGlyphs > DOM_GRID_CELL_LIMIT;
  const isTextPreviewCapped = totalGlyphs > TEXT_PREVIEW_CELL_LIMIT;
  const approxChars =
    outputFormat === 'flat'
      ? totalGlyphs * 2
      : totalGlyphs * 2 + Math.max(0, rows - 1);
  const rawText = isTextPreviewCapped ? '' : formatGridText(grid, outputFormat);
  const charCount = isTextPreviewCapped ? approxChars : rawText.length;
  const platformNote =
    charCount <= 280
      ? 'Fits X, SMS, Discord'
      : charCount <= 2000
        ? 'Fits Discord & iMessage'
        : 'Best for PNG or TXT export';

  useEffect(() => {
    const handlePointerUp = () => {
      setIsPainting(false);
      isDraggingSplit.current = false;
    };
    window.addEventListener('pointerup', handlePointerUp);
    return () => window.removeEventListener('pointerup', handlePointerUp);
  }, []);

  useEffect(() => {
    if (!useCanvasRenderer) return;
    const canvas = previewCanvasRef.current;
    if (!canvas) return;
    renderMoonGridPreviewCanvas(canvas, grid, backdrop, 720);
  }, [useCanvasRenderer, grid, backdrop, stageMode]);

  const updateSplitFromClientX = (clientX: number) => {
    const el = compareRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = ((clientX - rect.left) / Math.max(1, rect.width)) * 100;
    setSplitPos(Math.max(4, Math.min(96, pct)));
  };

  // Compute crisp responsive emoji size so the grid stays square and never wraps raggedly
  const cellFontClamp =
    cols <= 12
      ? 'clamp(22px, 3.6vw, 42px)'
      : cols <= 16
        ? 'clamp(18px, 2.8vw, 34px)'
        : cols <= 22
          ? 'clamp(14px, 2.1vw, 25px)'
          : cols <= 30
            ? 'clamp(11px, 1.55vw, 19px)'
            : 'clamp(9px, 1.15vw, 14px)';

  const isLightBackdrop = backdrop === 'paper';
  const backdropHex = getStageBackdropHex(backdrop);

  return (
    <div className="flex flex-col gap-4">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Canvas view mode"
          className="inline-flex items-center gap-1 rounded-lg bg-[#13161E] p-1 border border-[#262B38]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={stageMode === 'art'}
            onClick={() => onStageModeChange('art')}
            className={`inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
              stageMode === 'art'
                ? 'bg-[#262B38] text-[#F5E6A3]'
                : 'text-[#9BA3B4] hover:text-[#ECEAE2]'
            }`}
          >
            <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
            Emoji Art
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={stageMode === 'compare'}
            disabled={!previewDataUrl}
            onClick={() => onStageModeChange('compare')}
            className={`inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
              stageMode === 'compare'
                ? 'bg-[#262B38] text-[#F5E6A3]'
                : 'text-[#9BA3B4] hover:text-[#ECEAE2]'
            }`}
          >
            <SplitSquareHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            Compare
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={stageMode === 'paint'}
            disabled={useCanvasRenderer}
            title={
              useCanvasRenderer
                ? `Paint mode supports grids up to ${DOM_GRID_CELL_LIMIT.toLocaleString()} cells`
                : 'Paint individual moon cells'
            }
            onClick={() => onStageModeChange('paint')}
            className={`inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
              stageMode === 'paint'
                ? 'bg-[#262B38] text-[#F5E6A3]'
                : 'text-[#9BA3B4] hover:text-[#ECEAE2]'
            }`}
          >
            <Paintbrush className="h-3.5 w-3.5" aria-hidden="true" />
            Paint
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Format toggle */}
          <div
            role="group"
            aria-label="Copy format"
            className="inline-flex items-center gap-1 rounded-lg bg-[#13161E] p-1 border border-[#262B38]"
          >
            <button
              type="button"
              onClick={() => onOutputFormatChange('lines')}
              className={`min-h-[36px] cursor-pointer rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                outputFormat === 'lines'
                  ? 'bg-[#262B38] text-[#ECEAE2]'
                  : 'text-[#9BA3B4] hover:text-[#ECEAE2]'
              }`}
            >
              Lines
            </button>
            <button
              type="button"
              onClick={() => onOutputFormatChange('flat')}
              className={`min-h-[36px] cursor-pointer rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                outputFormat === 'flat'
                  ? 'bg-[#262B38] text-[#ECEAE2]'
                  : 'text-[#9BA3B4] hover:text-[#ECEAE2]'
              }`}
            >
              Flat
            </button>
          </div>

          <button
            type="button"
            onClick={onCopyText}
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-lg bg-[#F5E6A3] px-4 py-2 text-xs font-semibold text-[#0B0D12] whitespace-nowrap shrink-0 transition-colors hover:bg-[#FAF0C2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5E6A3]"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                Copy Emoji Art
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onDownloadPng}
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg border border-[#262B38] bg-[#13161E] px-3 py-2 text-xs font-medium text-[#ECEAE2] whitespace-nowrap shrink-0 transition-colors hover:bg-[#1B1F2A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5E6A3]"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            PNG
          </button>

          <button
            type="button"
            onClick={onDownloadTxt}
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg border border-[#262B38] bg-[#13161E] px-3 py-2 text-xs font-medium text-[#ECEAE2] whitespace-nowrap shrink-0 transition-colors hover:bg-[#1B1F2A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5E6A3]"
          >
            TXT
          </button>
        </div>
      </div>

      {/* Paint Brush Strip */}
      {stageMode === 'paint' && !useCanvasRenderer && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#262B38] bg-[#13161E] px-4 py-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-xs font-medium text-[#9BA3B4]">Brush</span>
            {MOON_DESCRIPTORS.map((desc) => (
              <button
                key={desc.glyph}
                type="button"
                title={`${desc.name} — ${desc.phaseNote}`}
                aria-label={`Select ${desc.name} brush`}
                aria-pressed={activeBrush === desc.glyph}
                onClick={() => onActiveBrushChange(desc.glyph)}
                className={`font-emoji flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg text-xl transition-transform hover:scale-105 ${
                  activeBrush === desc.glyph
                    ? 'bg-[#262B38] ring-2 ring-[#F5E6A3]'
                    : 'bg-[#0B0D12]/60 hover:bg-[#1B1F2A]'
                }`}
              >
                {desc.glyph}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onUndo}
              disabled={!canUndo}
              className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-lg border border-[#262B38] px-3 py-1.5 text-xs font-medium text-[#ECEAE2] whitespace-nowrap shrink-0 transition-colors hover:bg-[#1B1F2A] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
              Undo
            </button>
            <button
              type="button"
              onClick={onClearEdits}
              disabled={!hasManualEdits}
              className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-lg border border-[#262B38] px-3 py-1.5 text-xs font-medium text-[#9BA3B4] whitespace-nowrap shrink-0 transition-colors hover:bg-[#1B1F2A] hover:text-[#ECEAE2] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reset Paint
            </button>
          </div>
        </div>
      )}

      {/* Main Moon Art Canvas Stage */}
      <div
        ref={stageRef}
        className="relative flex min-h-[420px] flex-col items-center justify-center overflow-hidden rounded-2xl border border-[#262B38] p-6 sm:p-10 transition-colors duration-200"
        style={{ backgroundColor: backdropHex }}
      >
        {stageMode === 'compare' && previewDataUrl ? (
          <div
            ref={compareRef}
            className="relative select-none overflow-hidden rounded-lg cursor-ew-resize touch-none"
            onPointerDown={(e) => {
              isDraggingSplit.current = true;
              updateSplitFromClientX(e.clientX);
            }}
            onPointerMove={(e) => {
              if (isDraggingSplit.current) {
                updateSplitFromClientX(e.clientX);
              }
            }}
          >
            {/* Base Moon Grid (canvas for large grids, DOM for crisp small grids) */}
            {useCanvasRenderer ? (
              <canvas
                ref={previewCanvasRef}
                aria-label={`Moon emoji art preview for ${sourceLabel}`}
                className="block max-w-full rounded-sm"
              />
            ) : (
              <div
                className="font-emoji grid leading-none"
                style={{
                  gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
                  fontSize: cellFontClamp,
                }}
              >
                {grid.flatMap((row, r) =>
                  row.map((glyph, c) => (
                    <span
                      key={`${r}-${c}`}
                      className="flex aspect-square items-center justify-center select-none"
                      style={{ width: '1.12em', height: '1.12em' }}
                    >
                      {glyph}
                    </span>
                  ))
                )}
              </div>
            )}

            {/* Clipped Original Photo Overlay */}
            <div
              className="pointer-events-none absolute inset-0 overflow-hidden"
              style={{ clipPath: `inset(0 ${100 - splitPos}% 0 0)` }}
            >
              <img
                src={previewDataUrl}
                alt={`Original image for ${sourceLabel}`}
                referrerPolicy="no-referrer"
                className="h-full w-full object-fill"
              />
            </div>

            {/* Divider line */}
            <div
              className="pointer-events-none absolute inset-y-0 w-0.5 bg-[#F5E6A3]"
              style={{ left: `${splitPos}%` }}
            >
              <div className="absolute top-1/2 left-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[#0B0D12] bg-[#F5E6A3] text-[#0B0D12] shadow-md">
                <SplitSquareHorizontal className="h-4 w-4" aria-hidden="true" />
              </div>
            </div>

            {/* Accessible hidden range slider for keyboard control */}
            <input
              type="range"
              min={4}
              max={96}
              value={Math.round(splitPos)}
              onChange={(e) => setSplitPos(Number(e.target.value))}
              aria-label="Compare original image and moon emoji art"
              className="sr-only"
            />
          </div>
        ) : useCanvasRenderer ? (
          <div className="flex max-w-full items-center justify-center overflow-auto">
            <canvas
              ref={previewCanvasRef}
              aria-label={`Moon emoji art preview for ${sourceLabel}`}
              className={`block max-w-full rounded-sm transition-opacity ${
                isRendering ? 'opacity-65' : 'opacity-100'
              }`}
            />
          </div>
        ) : (
          <div
            className="font-emoji grid select-none leading-none"
            style={{
              gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
              fontSize: cellFontClamp,
            }}
            onMouseLeave={() => setHoveredCell(null)}
          >
            {grid.flatMap((row, r) =>
              row.map((glyph, c) =>
                stageMode === 'paint' ? (
                  <button
                    key={`${r}-${c}`}
                    type="button"
                    aria-label={`Cell row ${r + 1}, column ${c + 1}, ${glyph}`}
                    onPointerDown={(e) => {
                      e.preventDefault();
                      onBeginPaintStroke();
                      setIsPainting(true);
                      onPaintCell(r, c, activeBrush);
                    }}
                    onPointerEnter={() => {
                      setHoveredCell({ r, c, g: glyph });
                      if (isPainting) {
                        onPaintCell(r, c, activeBrush);
                      }
                    }}
                    className={`flex aspect-square cursor-crosshair items-center justify-center rounded-sm transition-transform hover:scale-110 ${
                      isLightBackdrop ? 'hover:bg-black/10' : 'hover:bg-white/10'
                    }`}
                    style={{ width: '1.12em', height: '1.12em' }}
                  >
                    {glyph}
                  </button>
                ) : (
                  <span
                    key={`${r}-${c}`}
                    className="flex aspect-square items-center justify-center select-text"
                    style={{ width: '1.12em', height: '1.12em' }}
                  >
                    {glyph}
                  </span>
                )
              )
            )}
          </div>
        )}

        {/* Bottom stage bar: backdrop switch + paint coordinate */}
        <div className="mt-7 flex w-full flex-wrap items-center justify-between gap-3 border-t border-current/10 pt-4">
          <div className="flex items-center gap-1.5">
            <span
              className={`mr-1 text-xs ${
                isLightBackdrop ? 'text-[#4B5563]' : 'text-[#9BA3B4]'
              }`}
            >
              Backdrop
            </span>
            {BACKDROP_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onBackdropChange(opt.id)}
                className={`min-h-[30px] cursor-pointer rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  backdrop === opt.id
                    ? isLightBackdrop
                      ? 'bg-[#0B0D12] text-[#ECEAE2]'
                      : 'bg-[#262B38] text-[#F5E6A3]'
                    : isLightBackdrop
                      ? 'text-[#4B5563] hover:bg-black/5 hover:text-[#0B0D12]'
                      : 'text-[#9BA3B4] hover:bg-white/5 hover:text-[#ECEAE2]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <span
            className={`font-mono text-xs tabular-nums ${
              isLightBackdrop ? 'text-[#4B5563]' : 'text-[#9BA3B4]'
            }`}
          >
            {stageMode === 'paint' && hoveredCell
              ? `Row ${hoveredCell.r + 1}, Col ${hoveredCell.c + 1} · ${hoveredCell.g}`
              : stageMode === 'compare'
                ? 'Drag divider to compare'
                : sourceLabel}
          </span>
        </div>
      </div>

      {/* Unboxed inline metadata row */}
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-xs text-[#9BA3B4]">
        <div className="flex flex-wrap items-center gap-2 font-mono tabular-nums">
          <span>
            {cols} × {rows} grid
          </span>
          <span aria-hidden="true">·</span>
          <span>{totalGlyphs.toLocaleString()} moons</span>
          <span aria-hidden="true">·</span>
          <span>{charCount.toLocaleString()} chars</span>
          <span aria-hidden="true">·</span>
          <span className="font-sans">
            {isRendering ? 'Rendering…' : platformNote}
          </span>
        </div>
        {hasManualEdits && (
          <span className="text-[#F5E6A3]">Manual paint edits applied</span>
        )}
      </div>

      {/* Collapsible/quiet raw text preview */}
      <div className="rounded-xl border border-[#262B38] bg-[#13161E] px-4 py-3">
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-[#9BA3B4]">
            {outputFormat === 'flat'
              ? 'Flat output (matches single-line chat pastes)'
              : 'Line-broken output (ready to paste as rows)'}
          </span>
          <button
            type="button"
            onClick={onCopyText}
            className="cursor-pointer text-xs font-medium text-[#F5E6A3] hover:underline hover:underline-offset-4 whitespace-nowrap shrink-0"
          >
            {copied ? 'Copied' : 'Copy text'}
          </button>
        </div>
        {isTextPreviewCapped ? (
          <p className="py-1 text-xs text-[#9BA3B4]">
            Preview hidden for grids over {TEXT_PREVIEW_CELL_LIMIT.toLocaleString()} cells to keep the browser fast. Use <span className="text-[#ECEAE2]">Copy Emoji Art</span>, <span className="text-[#ECEAE2]">TXT</span>, or <span className="text-[#ECEAE2]">PNG</span> to get the full {cols} × {rows} output.
          </p>
        ) : (
          <textarea
            readOnly
            value={rawText}
            rows={outputFormat === 'flat' ? 2 : Math.min(4, rows)}
            aria-label="Generated moon emoji text output"
            onFocus={(e) => e.currentTarget.select()}
            className="font-emoji w-full resize-none bg-transparent text-xs leading-relaxed text-[#ECEAE2]/90 outline-none select-all"
          />
        )}
      </div>
    </div>
  );
}
