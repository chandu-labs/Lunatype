import { Check, Copy } from 'lucide-react';
import { CLASSIC_CAT_COLS, CLASSIC_CAT_GRID, SamplePreset } from '../data/samples';

interface GallerySectionProps {
  samples: SamplePreset[];
  activeSampleId: string | null;
  isClassicActive: boolean;
  onSelectSample: (sample: SamplePreset) => void;
  onLoadClassicCat: () => void;
  onCopyClassicCat: () => void;
  classicCopied: boolean;
}

export function GallerySection({
  samples,
  activeSampleId,
  isClassicActive,
  onSelectSample,
  onLoadClassicCat,
  onCopyClassicCat,
  classicCopied,
}: GallerySectionProps) {
  return (
    <section
      id="gallery"
      className="border-t border-[#262B38] py-20 scroll-mt-20"
    >
      <div className="mx-auto max-w-[1280px] px-6">
        <div className="mb-10 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="font-display text-3xl font-semibold tracking-tight text-[#ECEAE2]">
              Starter gallery
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#9BA3B4]">
              Start from the classic 13×10 moon cat or click any high-contrast study below to load it into the studio.
            </p>
          </div>
          <span className="text-xs text-[#9BA3B4]">
            High contrast · Clean silhouettes · Bundled locally
          </span>
        </div>

        {/* Classic Cat Featured Split Row */}
        <div className="mb-8 grid items-stretch gap-6 rounded-2xl border border-[#262B38] bg-[#13161E] p-6 lg:grid-cols-[auto_1fr] lg:p-8">
          <div className="flex items-center justify-center rounded-xl bg-[#0B0D12] p-5 border border-[#262B38]/70">
            <div
              className="font-emoji grid leading-none"
              style={{
                gridTemplateColumns: `repeat(${CLASSIC_CAT_COLS}, minmax(0, 1fr))`,
                fontSize: 'clamp(16px, 2vw, 22px)',
              }}
              aria-label="Classic 13 by 10 moon emoji cat"
            >
              {CLASSIC_CAT_GRID.flatMap((row, r) =>
                row.map((glyph, c) => (
                  <span
                    key={`${r}-${c}`}
                    className="flex aspect-square items-center justify-center"
                    style={{ width: '1.14em', height: '1.14em' }}
                  >
                    {glyph}
                  </span>
                ))
              )}
            </div>
          </div>

          <div className="flex flex-col justify-between gap-6">
            <div>
              <p className="text-xs font-medium text-[#F5E6A3]">
                Featured reference · 13 × 10 grid · 130 moons
              </p>
              <h3 className="mt-2 font-display text-2xl font-semibold text-[#ECEAE2]">
                Classic Moon Cat
              </h3>
              <p className="mt-2 max-w-lg text-sm leading-relaxed text-[#9BA3B4]">
                Notice how directional gibbous and quarter moons soften the head and tail edges against the bright full-moon ground, while two crescent moons (<span className="font-emoji">🌙</span>) turn the eyes into glowing highlights. Open it in the studio to paint edits or export a PNG card.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onLoadClassicCat}
                className={`inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  isClassicActive
                    ? 'bg-[#262B38] text-[#F5E6A3]'
                    : 'bg-[#F5E6A3] text-[#0B0D12] hover:bg-[#FAF0C2]'
                }`}
              >
                {isClassicActive ? 'Loaded in Studio' : 'Open in Studio'}
              </button>
              <button
                type="button"
                onClick={onCopyClassicCat}
                className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-lg border border-[#262B38] px-4 py-2 text-sm font-medium text-[#ECEAE2] whitespace-nowrap shrink-0 transition-colors hover:bg-[#1B1F2A]"
              >
                {classicCopied ? (
                  <>
                    <Check className="h-4 w-4 text-[#F5E6A3]" aria-hidden="true" />
                    Copied flat text
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    Copy flat string
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* 4 Sample Portraits Grid */}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {samples.map((sample) => {
            const isSelected = !isClassicActive && activeSampleId === sample.id;
            return (
              <button
                key={sample.id}
                type="button"
                onClick={() => onSelectSample(sample)}
                className={`group flex cursor-pointer flex-col overflow-hidden rounded-2xl border text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5E6A3] ${
                  isSelected
                    ? 'border-[#F5E6A3] bg-[#1B1F2A]'
                    : 'border-[#262B38] bg-[#13161E] hover:border-[#3E465C] hover:bg-[#171B24]'
                }`}
              >
                <div className="relative aspect-square w-full overflow-hidden bg-[#0B0D12]">
                  <img
                    src={sample.src}
                    alt={sample.alt}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="flex flex-1 flex-col justify-between gap-1 p-4">
                  <span className="text-sm font-semibold text-[#ECEAE2]">
                    {sample.title}
                  </span>
                  <span className="text-xs text-[#9BA3B4]">
                    {sample.subtitle}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
