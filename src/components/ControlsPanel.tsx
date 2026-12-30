import { useState } from 'react';
import { Link2, RotateCcw, Unlink2, Upload } from 'lucide-react';
import {
  ConversionSettings,
  FitMode,
  MAX_GRID_DIM,
  MIN_GRID_DIM,
  MatchMode,
  PalettePreset,
  clampGridDim,
} from '../lib/moonEngine';

interface ControlsPanelProps {
  settings: ConversionSettings;
  onChange: (patch: Partial<ConversionSettings>) => void;
  onReset: () => void;
  onFileSelected: (file: File) => void;
  onUploadClick: () => void;
  sourcePreviewUrl: string | null;
  sourceName: string;
  isClassicPreset: boolean;
  computedRows: number;
  onRestoreAutoFromImage: () => void;
}

const MATCH_MODES: { id: MatchMode; label: string }[] = [
  { id: 'directional', label: 'Directional' },
  { id: 'brightness', label: 'Brightness' },
  { id: 'dithered', label: 'Dithered' },
];

const PALETTE_OPTIONS: { id: PalettePreset; label: string }[] = [
  { id: 'full', label: 'Full (8)' },
  { id: 'five', label: '5-Step' },
  { id: 'contrast', label: 'High' },
];

export function ControlsPanel({
  settings,
  onChange,
  onReset,
  onFileSelected,
  onUploadClick,
  sourcePreviewUrl,
  sourceName,
  isClassicPreset,
  computedRows,
  onRestoreAutoFromImage,
}: ControlsPanelProps) {
  const [isDragging, setIsDragging] = useState(false);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      onFileSelected(file);
    }
  };

  return (
    <aside
      aria-label="Conversion controls"
      className="flex flex-col divide-y divide-[#262B38] rounded-2xl border border-[#262B38] bg-[#13161E]"
    >
      {/* Source image dropzone */}
      <div className="p-5">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-[#ECEAE2]">Source image</h2>
          <button
            type="button"
            onClick={onUploadClick}
            className="cursor-pointer text-xs font-medium text-[#F5E6A3] hover:underline hover:underline-offset-4 whitespace-nowrap shrink-0"
          >
            Choose file
          </button>
        </div>

        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          onClick={onUploadClick}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onUploadClick();
            }
          }}
          className={`flex cursor-pointer items-center gap-3.5 rounded-xl border border-dashed p-3 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5E6A3] ${
            isDragging
              ? 'border-[#F5E6A3] bg-[#F5E6A3]/10'
              : 'border-[#353C4E] bg-[#0B0D12]/60 hover:border-[#F5E6A3]/60'
          }`}
        >
          {sourcePreviewUrl ? (
            <img
              src={sourcePreviewUrl}
              alt={sourceName}
              referrerPolicy="no-referrer"
              className="h-14 w-14 shrink-0 rounded-lg object-cover border border-[#262B38]"
            />
          ) : (
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg border border-[#262B38] bg-[#1B1F2A] text-[#F5E6A3]">
              <Upload className="h-5 w-5" aria-hidden="true" />
            </div>
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-[#ECEAE2]">
              {sourceName}
            </p>
            <p className="mt-0.5 text-xs text-[#9BA3B4]">
              Drop image, click, or press Ctrl+V
            </p>
          </div>
        </div>

        {isClassicPreset && (
          <div className="mt-3 flex items-center justify-between gap-2 text-xs text-[#9BA3B4]">
            <span>Viewing the classic hand-crafted cat.</span>
            <button
              type="button"
              onClick={onRestoreAutoFromImage}
              className="cursor-pointer font-medium text-[#F5E6A3] hover:underline whitespace-nowrap shrink-0"
            >
              Convert photo
            </button>
          </div>
        )}
      </div>

      {/* Matching Mode & Palette */}
      <div className={`space-y-4 p-5 ${isClassicPreset ? 'opacity-50' : ''}`}>
        <div>
          <label className="mb-2 block text-xs font-medium text-[#9BA3B4]">
            Matching mode
          </label>
          <div className="grid grid-cols-3 gap-1 rounded-lg bg-[#0B0D12] p-1 border border-[#262B38]">
            {MATCH_MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => onChange({ mode: m.id })}
                className={`min-h-[34px] cursor-pointer rounded-md px-2 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
                  settings.mode === m.id
                    ? 'bg-[#262B38] text-[#F5E6A3]'
                    : 'text-[#9BA3B4] hover:text-[#ECEAE2]'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="mb-2 block text-xs font-medium text-[#9BA3B4]">
            Moon palette
          </label>
          <div className="grid grid-cols-3 gap-1 rounded-lg bg-[#0B0D12] p-1 border border-[#262B38]">
            {PALETTE_OPTIONS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => onChange({ palette: p.id })}
                className={`min-h-[34px] cursor-pointer rounded-md px-2 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
                  settings.palette === p.id
                    ? 'bg-[#262B38] text-[#F5E6A3]'
                    : 'text-[#9BA3B4] hover:text-[#ECEAE2]'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Sliders */}
      <div className={`space-y-4 p-5 ${isClassicPreset ? 'opacity-50' : ''}`}>
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-[#9BA3B4]">
              Grid size (max {MAX_GRID_DIM})
            </span>
            <button
              type="button"
              onClick={() =>
                onChange({
                  lockAspect: !settings.lockAspect,
                  rows: settings.lockAspect ? computedRows : settings.rows,
                })
              }
              className={`inline-flex cursor-pointer items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                settings.lockAspect
                  ? 'border-[#F5E6A3]/40 bg-[#F5E6A3]/10 text-[#F5E6A3]'
                  : 'border-[#262B38] bg-[#0B0D12] text-[#9BA3B4] hover:text-[#ECEAE2]'
              }`}
            >
              {settings.lockAspect ? (
                <>
                  <Link2 className="h-3 w-3" aria-hidden="true" />
                  Ratio locked
                </>
              ) : (
                <>
                  <Unlink2 className="h-3 w-3" aria-hidden="true" />
                  Free ratio
                </>
              )}
            </button>
          </div>

          <DimensionField
            id="ctrl-cols"
            label="Columns"
            value={settings.cols}
            min={MIN_GRID_DIM}
            max={MAX_GRID_DIM}
            onChange={(v) => onChange({ cols: clampGridDim(v) })}
          />

          <DimensionField
            id="ctrl-rows"
            label="Rows"
            value={settings.lockAspect ? computedRows : settings.rows}
            min={MIN_GRID_DIM}
            max={MAX_GRID_DIM}
            onChange={(v) =>
              onChange({
                lockAspect: false,
                rows: clampGridDim(v),
              })
            }
          />
        </div>

        <SliderField
          id="ctrl-brightness"
          label="Brightness"
          value={settings.brightness}
          min={-80}
          max={80}
          step={2}
          display={settings.brightness > 0 ? `+${settings.brightness}` : `${settings.brightness}`}
          onChange={(v) => onChange({ brightness: v })}
        />

        <SliderField
          id="ctrl-contrast"
          label="Contrast"
          value={settings.contrast}
          min={-60}
          max={95}
          step={1}
          display={settings.contrast > 0 ? `+${settings.contrast}` : `${settings.contrast}`}
          onChange={(v) => onChange({ contrast: v })}
        />

        {settings.mode === 'directional' && (
          <SliderField
            id="ctrl-edge"
            label="Edge sharpness"
            value={settings.edgeSharpness}
            min={0}
            max={100}
            step={2}
            display={`${settings.edgeSharpness}%`}
            onChange={(v) => onChange({ edgeSharpness: v })}
          />
        )}
      </div>

      {/* Polarity, Fit & Crescent Highlights */}
      <div className={`space-y-4 p-5 ${isClassicPreset ? 'opacity-50' : ''}`}>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#9BA3B4]">
              Polarity
            </label>
            <div className="grid grid-cols-2 gap-1 rounded-lg bg-[#0B0D12] p-1 border border-[#262B38]">
              <button
                type="button"
                onClick={() => onChange({ invert: false })}
                className={`min-h-[32px] cursor-pointer rounded-md text-xs font-medium transition-colors ${
                  !settings.invert
                    ? 'bg-[#262B38] text-[#F5E6A3]'
                    : 'text-[#9BA3B4] hover:text-[#ECEAE2]'
                }`}
              >
                Normal
              </button>
              <button
                type="button"
                onClick={() => onChange({ invert: true })}
                className={`min-h-[32px] cursor-pointer rounded-md text-xs font-medium transition-colors ${
                  settings.invert
                    ? 'bg-[#262B38] text-[#F5E6A3]'
                    : 'text-[#9BA3B4] hover:text-[#ECEAE2]'
                }`}
              >
                Invert
              </button>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#9BA3B4]">
              Framing
            </label>
            <div className="grid grid-cols-2 gap-1 rounded-lg bg-[#0B0D12] p-1 border border-[#262B38]">
              {(['cover', 'contain'] as FitMode[]).map((fit) => (
                <button
                  key={fit}
                  type="button"
                  onClick={() => onChange({ fit })}
                  className={`min-h-[32px] cursor-pointer rounded-md text-xs font-medium capitalize transition-colors ${
                    settings.fit === fit
                      ? 'bg-[#262B38] text-[#F5E6A3]'
                      : 'text-[#9BA3B4] hover:text-[#ECEAE2]'
                  }`}
                >
                  {fit}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-3 pt-1">
          <div className="flex items-center justify-between gap-3">
            <label
              htmlFor="ctrl-accent"
              className="flex cursor-pointer items-center gap-2 text-xs font-medium text-[#ECEAE2]"
            >
              <span className="font-emoji text-sm" aria-hidden="true">🌙</span>
              Highlight eyes & glints
            </label>
            <button
              id="ctrl-accent"
              type="button"
              role="switch"
              aria-checked={settings.useCrescentAccent}
              onClick={() =>
                onChange({ useCrescentAccent: !settings.useCrescentAccent })
              }
              className={`relative h-6 w-11 shrink-0 cursor-pointer rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5E6A3] ${
                settings.useCrescentAccent ? 'bg-[#F5E6A3]' : 'bg-[#262B38]'
              }`}
            >
              <span
                className={`absolute top-1 left-1 h-4 w-4 rounded-full bg-[#0B0D12] transition-transform ${
                  settings.useCrescentAccent ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {settings.useCrescentAccent && (
            <SliderField
              id="ctrl-accent-threshold"
              label="Glint threshold"
              value={settings.accentThreshold}
              min={20}
              max={95}
              step={1}
              display={`${settings.accentThreshold}%`}
              onChange={(v) => onChange({ accentThreshold: v })}
            />
          )}
        </div>
      </div>

      {/* Footer reset */}
      <div className="p-4">
        <button
          type="button"
          onClick={onReset}
          className="inline-flex min-h-[38px] w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#262B38] text-xs font-medium text-[#9BA3B4] transition-colors hover:bg-[#1B1F2A] hover:text-[#ECEAE2]"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          Reset settings
        </button>
      </div>
    </aside>
  );
}

interface SliderFieldProps {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  display: string;
  onChange: (value: number) => void;
}

function SliderField({
  id,
  label,
  value,
  min,
  max,
  step,
  display,
  onChange,
}: SliderFieldProps) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2 text-xs">
        <label htmlFor={id} className="font-medium text-[#ECEAE2]">
          {label}
        </label>
        <span className="font-mono tabular-nums text-[#F5E6A3]">{display}</span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="lunar-slider"
      />
    </div>
  );
}

interface DimensionFieldProps {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
}

function DimensionField({
  id,
  label,
  value,
  min,
  max,
  onChange,
}: DimensionFieldProps) {
  const handleNumberInput = (raw: string) => {
    if (raw === '') return;
    const parsed = Number(raw);
    if (Number.isFinite(parsed)) {
      onChange(parsed);
    }
  };

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2 text-xs">
        <label htmlFor={id} className="font-medium text-[#ECEAE2]">
          {label}
        </label>
        <input
          id={`${id}-num`}
          type="number"
          min={min}
          max={max}
          step={1}
          value={value}
          aria-label={`${label} count`}
          onChange={(e) => handleNumberInput(e.target.value)}
          className="w-20 rounded-md border border-[#262B38] bg-[#0B0D12] px-2 py-1 text-right font-mono text-xs tabular-nums text-[#F5E6A3] outline-none focus-visible:border-[#F5E6A3]"
        />
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={1}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="lunar-slider"
      />
    </div>
  );
}
