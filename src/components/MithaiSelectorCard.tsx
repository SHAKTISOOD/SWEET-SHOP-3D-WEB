import { Check, ChevronLeft, ChevronRight } from 'lucide-react';
import { SHOWCASE_SWEETS, WEIGHT_OPTIONS, WeightGrams } from '../data/sweets';
import { formatINR, formatWeight } from '../utils/cart';

interface MithaiSelectorCardProps {
  activeTrayIndex: number;
  selectedGramsForActive: number;
  recentFeedback: string | null;
  onSelectTray: (trayIndex: number) => void;
  onSelectWeight: (sweetId: string, grams: WeightGrams) => void;
}

export function MithaiSelectorCard({
  activeTrayIndex,
  selectedGramsForActive,
  recentFeedback,
  onSelectTray,
  onSelectWeight,
}: MithaiSelectorCardProps) {
  const sweet = SHOWCASE_SWEETS[activeTrayIndex] ?? SHOWCASE_SWEETS[0];

  const handlePrev = () => {
    const prev = (activeTrayIndex - 1 + SHOWCASE_SWEETS.length) % SHOWCASE_SWEETS.length;
    onSelectTray(prev);
  };

  const handleNext = () => {
    const next = (activeTrayIndex + 1) % SHOWCASE_SWEETS.length;
    onSelectTray(next);
  };

  return (
    <section className="w-full max-w-[430px] pointer-events-auto" aria-label="Mithai showcase selector">
      <p className="text-xs font-semibold tracking-[0.2em] text-[#E5A93C] mb-2">
        02 · MITHAI COUNTER
      </p>
      <h2 className="font-display text-3xl sm:text-4xl font-semibold leading-[1.12] text-[#FAF6EE] text-shadow-hero text-balance">
        Har tray mein, aaj subah ki taazi mithai.
      </h2>

      {/* Active Sweet Card */}
      <div
        className="mt-5 rounded-2xl border border-[#E5A93C]/28 p-5 shadow-[0_18px_44px_rgba(3,10,7,0.55)]"
        style={{ backgroundColor: 'rgba(10, 27, 20, 0.90)' }}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-baseline gap-2.5 flex-wrap">
              <h3 className="font-display text-2xl font-semibold text-[#FAF6EE]">
                {sweet.name}
              </h3>
              <span className="font-devanagari text-base font-medium text-[#E5A93C]">
                {sweet.hindiName}
              </span>
            </div>
            <p className="mt-1 text-xs text-[#FAF6EE]/70">
              {sweet.tagNote}
            </p>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous sweet tray"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E5A93C]/35 text-[#FAF6EE] transition-colors hover:bg-[#E5A93C]/20 cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next sweet tray"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E5A93C]/35 text-[#FAF6EE] transition-colors hover:bg-[#E5A93C]/20 cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-[#FAF6EE]/82">
          {sweet.description}
        </p>

        <div className="mt-4 flex items-center justify-between border-y border-[#E5A93C]/18 py-2.5">
          <div className="flex items-baseline gap-1.5 tabular-nums">
            <span className="text-xl font-bold text-[#F4B41A]">
              {formatINR(sweet.pricePerKg)}
            </span>
            <span className="text-xs text-[#FAF6EE]/65">/ kg</span>
          </div>
          <span className="text-xs text-[#FAF6EE]/70 tabular-nums">
            Tray {activeTrayIndex + 1} of {SHOWCASE_SWEETS.length}
          </span>
        </div>

        {/* Golden Hexagonal Weight Selector Buttons */}
        <div className="mt-4">
          <div className="flex items-center justify-between mb-2.5">
            <span className="text-xs font-medium text-[#FAF6EE]/78">
              Select weight for your Thaila
            </span>
            {selectedGramsForActive > 0 && (
              <span className="text-xs font-semibold text-[#F4B41A] tabular-nums">
                In Thaila: {formatWeight(selectedGramsForActive)}
              </span>
            )}
          </div>

          <div className="grid grid-cols-4 gap-2.5">
            {WEIGHT_OPTIONS.map((opt) => {
              const isSelected = selectedGramsForActive === opt.grams;
              const priceForWeight = Math.round((sweet.pricePerKg * opt.grams) / 1000);
              return (
                <button
                  key={opt.grams}
                  type="button"
                  onClick={() => onSelectWeight(sweet.id, opt.grams)}
                  aria-label={`Add ${opt.label} of ${sweet.name} for ${formatINR(priceForWeight)}`}
                  aria-pressed={isSelected}
                  className="group flex flex-col items-center gap-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F4B41A] rounded-lg cursor-pointer"
                >
                  <span
                    className={`hex-weight-btn flex h-14 w-14 items-center justify-center text-xs font-bold tabular-nums transition-transform duration-150 group-hover:scale-105 group-active:scale-95 ${
                      isSelected
                        ? 'bg-gradient-to-b from-[#FFF0B5] via-[#F4B41A] to-[#C88412] text-[#0B3B2B] shadow-[0_0_20px_rgba(244,180,26,0.5)]'
                        : 'bg-gradient-to-b from-[#E5A93C]/90 to-[#A66D14] text-[#0B3B2B] opacity-90 group-hover:opacity-100'
                    }`}
                  >
                    {opt.shortLabel}
                  </span>
                  <span className="text-[11px] font-medium text-[#FAF6EE]/75 tabular-nums">
                    {formatINR(priceForWeight)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Live Confirmation Feedback */}
        <div className="mt-3.5 min-h-[24px] flex items-center justify-between">
          {recentFeedback ? (
            <p
              role="status"
              className="flex items-center gap-1.5 text-xs font-semibold text-[#F4B41A]"
            >
              <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{recentFeedback}</span>
            </p>
          ) : (
            <p className="text-xs text-[#FAF6EE]/55">
              Tap a golden weight to add directly to Lalaji&apos;s bill.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
