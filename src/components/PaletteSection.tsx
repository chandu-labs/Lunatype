import { MOON_DESCRIPTORS, MoonGlyph } from '../lib/moonEngine';

interface PaletteSectionProps {
  activeBrush: MoonGlyph;
  onSelectBrush: (glyph: MoonGlyph) => void;
}

export function PaletteSection({ activeBrush, onSelectBrush }: PaletteSectionProps) {
  return (
    <section
      id="palette"
      className="border-t border-[#262B38] py-20 scroll-mt-20"
    >
      <div className="mx-auto max-w-[1280px] px-6">
        <div className="mb-10 max-w-2xl">
          <h2 className="font-display text-3xl font-semibold tracking-tight text-[#ECEAE2]">
            Directional phase palette
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#9BA3B4]">
            Standard brightness converters treat each emoji as a flat pixel. Lunatype divides every circular cell into four vertical strips and matches left-to-right light falloff so curved silhouettes stay crisp even at 12 columns wide.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {MOON_DESCRIPTORS.map((desc) => {
            const isActive = activeBrush === desc.glyph;
            return (
              <button
                key={desc.glyph}
                type="button"
                onClick={() => onSelectBrush(desc.glyph)}
                className={`flex cursor-pointer items-center gap-4 rounded-xl border p-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5E6A3] ${
                  isActive
                    ? 'border-[#F5E6A3] bg-[#1B1F2A]'
                    : 'border-[#262B38] bg-[#13161E] hover:border-[#3E465C]'
                }`}
              >
                <span className="font-emoji flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-[#0B0D12] text-3xl">
                  {desc.glyph}
                </span>

                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="truncate text-sm font-semibold text-[#ECEAE2]">
                      {desc.name}
                    </span>
                    <span className="font-mono text-xs tabular-nums text-[#9BA3B4] shrink-0">
                      {Math.round(desc.mean * 100)}%
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-[#9BA3B4]">
                    {desc.phaseNote}
                  </p>

                  {/* 4-strip directional brightness profile */}
                  <div
                    className="mt-2.5 grid h-2 w-full grid-cols-4 gap-0.5 overflow-hidden rounded-sm bg-[#0B0D12]"
                    aria-hidden="true"
                  >
                    {desc.strips.map((val, idx) => (
                      <div
                        key={idx}
                        className="h-full"
                        style={{
                          backgroundColor: '#F5E6A3',
                          opacity: Math.max(0.08, val),
                        }}
                      />
                    ))}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
