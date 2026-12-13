import { ArrowDown, Check, Flame } from 'lucide-react';
import { JALEBI_ITEM, SHOWCASE_SWEETS, WeightGrams } from '../data/sweets';
import { CartLineItem } from '../utils/cart';
import { CHAPTERS, ChapterId } from '../utils/scrollChoreography';
import { BillReceiptCard } from './BillReceiptCard';
import { LocationMapCard } from './LocationMapCard';
import { MithaiSelectorCard } from './MithaiSelectorCard';

interface ChapterOverlaysProps {
  chapterId: ChapterId;
  isHeritageBeat: boolean;
  activeTrayIndex: number;
  selectedGramsForActive: number;
  recentFeedback: string | null;
  jalebiAddedNotice: boolean;
  receiptLines: CartLineItem[];
  isSampleOrder: boolean;
  subtotal: number;
  total: number;
  orderConfirmed: boolean;
  onJumpToChapter: (chapterId: ChapterId) => void;
  onSelectTray: (trayIndex: number) => void;
  onSelectWeight: (sweetId: string, grams: WeightGrams) => void;
  onQuickAddJalebi: () => void;
  onAdjustGrams: (sweetId: string, deltaGrams: number) => void;
  onRemoveItem: (sweetId: string) => void;
  onConfirmOrder: () => void;
}

export function ChapterOverlays({
  chapterId,
  isHeritageBeat,
  activeTrayIndex,
  selectedGramsForActive,
  recentFeedback,
  jalebiAddedNotice,
  receiptLines,
  isSampleOrder,
  subtotal,
  total,
  orderConfirmed,
  onJumpToChapter,
  onSelectTray,
  onSelectWeight,
  onQuickAddJalebi,
  onAdjustGrams,
  onRemoveItem,
  onConfirmOrder,
}: ChapterOverlaysProps) {
  const activeSweet = SHOWCASE_SWEETS[activeTrayIndex] ?? SHOWCASE_SWEETS[0];

  return (
    <div className="fixed inset-0 z-20 pointer-events-none flex flex-col justify-end sm:justify-center">
      {/* Measured contrast scrim: left-side dark gradient on desktop, bottom-up on mobile */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 hidden sm:block"
        style={{
          background:
            'linear-gradient(90deg, rgba(6, 17, 12, 0.90) 0%, rgba(6, 17, 12, 0.70) 34%, rgba(6, 17, 12, 0.20) 56%, rgba(6, 17, 12, 0) 74%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 sm:hidden"
        style={{
          background:
            'linear-gradient(0deg, rgba(6, 17, 12, 0.94) 0%, rgba(6, 17, 12, 0.78) 46%, rgba(6, 17, 12, 0.14) 76%, rgba(6, 17, 12, 0) 100%)',
        }}
      />

      {/* Left-aligned Editorial Content Container */}
      <div className="relative z-10 w-full max-w-[1320px] mx-auto px-5 pb-6 pt-20 sm:px-10 sm:py-0">
        {/* Chapter 1: Storefront Arrival */}
        {chapterId === 1 && (
          <section className="max-w-[440px] pointer-events-auto" aria-label="Storefront arrival">
            <p className="text-xs font-semibold tracking-[0.22em] text-[#E5A93C] mb-3">
              SWEET SHOP · SINCE 1965
            </p>
            <h1 className="font-display text-4xl sm:text-6xl font-semibold leading-[1.06] text-[#FAF6EE] text-shadow-hero text-balance">
              Mooh meetha kijiye.
            </h1>
            <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#FAF6EE]/88 max-w-[38ch]">
              Har subah, 1965 se, is gali mein sabse pehle hamara shutter uthta hai.
            </p>
            <button
              type="button"
              onClick={() => onJumpToChapter(2)}
              className="mt-6 inline-flex items-center gap-2.5 text-xs font-bold tracking-[0.2em] text-[#F4B41A] transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F4B41A] cursor-pointer"
            >
              <span>SCROLL TO OPEN</span>
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
            </button>
          </section>
        )}

        {/* Chapter 2: Opening the Shutter & Entering */}
        {chapterId === 2 && (
          <section className="max-w-[440px] pointer-events-auto" aria-label="Opening the shutter">
            <p className="text-xs font-semibold tracking-[0.22em] text-[#E5A93C] mb-3">
              01 · DUKAAN KHUL GAYI
            </p>
            <h2 className="font-display text-4xl sm:text-5xl font-semibold leading-[1.08] text-[#FAF6EE] text-shadow-hero text-balance">
              Aaiye, andar aaiye.
            </h2>
            <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#FAF6EE]/88 max-w-[36ch]">
              Ghee ki khushboo, kadhai ki garmi — aur Lalaji ki muskaan.
            </p>
            <button
              type="button"
              onClick={() => onJumpToChapter(3)}
              className="mt-6 inline-flex items-center gap-2 rounded-full border border-[#E5A93C]/50 px-4 py-2 text-xs font-semibold tracking-[0.14em] text-[#FAF6EE] transition-colors hover:bg-[#E5A93C]/20 cursor-pointer"
              style={{ backgroundColor: 'rgba(11, 59, 43, 0.72)' }}
            >
              <span>EXPLORE MITHAI COUNTER</span>
              <ArrowDown className="h-3.5 w-3.5 text-[#F4B41A]" aria-hidden="true" />
            </button>
          </section>
        )}

        {/* Chapter 3: Interactive 3D Mithai Showcase Counter */}
        {chapterId === 3 && (
          <MithaiSelectorCard
            activeTrayIndex={activeTrayIndex}
            selectedGramsForActive={selectedGramsForActive}
            recentFeedback={recentFeedback}
            onSelectTray={onSelectTray}
            onSelectWeight={onSelectWeight}
          />
        )}

        {/* Chapter 4: Live Kadhai Kitchen & Heritage Wall */}
        {chapterId === 4 && !isHeritageBeat && (
          <section className="max-w-[440px] pointer-events-auto" aria-label="Live kadhai kitchen">
            <p className="text-xs font-semibold tracking-[0.22em] text-[#E5A93C] mb-3">
              03 · HATH KI KARIGARI
            </p>
            <h2 className="font-display text-4xl sm:text-5xl font-semibold leading-[1.08] text-[#FAF6EE] text-shadow-hero text-balance">
              Jalebi, roz haath se.
            </h2>
            <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#FAF6EE]/88 max-w-[36ch]">
              Kesar-ghee, garam chashni — aur wahi purana tareeka. Koi machine nahin.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onQuickAddJalebi}
                data-testid="quick-add-jalebi-button"
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#E5A93C] to-[#F4B41A] px-5 py-2.5 text-sm font-bold text-[#0B3B2B] shadow-[0_8px_24px_rgba(229,169,60,0.38)] transition-transform duration-150 hover:scale-[1.03] active:scale-[0.98] cursor-pointer whitespace-nowrap"
              >
                <Flame className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{JALEBI_ITEM.name} 250g · ₹120</span>
              </button>
              {jalebiAddedNotice && (
                <span
                  role="status"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#F4B41A]"
                >
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  Added to Thaila
                </span>
              )}
            </div>
          </section>
        )}

        {chapterId === 4 && isHeritageBeat && (
          <section className="max-w-[440px] pointer-events-auto" aria-label="Heritage wall since 1965">
            <p className="text-xs font-semibold tracking-[0.22em] text-[#E5A93C] mb-3">
              04 · HAMARI VIRASAT
            </p>
            <h2 className="font-display text-4xl sm:text-5xl font-semibold leading-[1.08] text-[#FAF6EE] text-shadow-hero text-balance">
              Ek kadhai se shuruaat.
            </h2>
            <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#FAF6EE]/88 max-w-[36ch]">
              1965 mein ek chhoti si bhatti se shuru hua safar. Recipe aaj bhi wahi hai.
            </p>
            <p className="mt-4 font-devanagari text-sm font-medium text-[#E5A93C]">
              स्थापित 1965 · शुद्ध देसी घी की परंपरा
            </p>
          </section>
        )}

        {/* Chapter 5: Billing & Gift Box Packing */}
        {chapterId === 5 && (
          <BillReceiptCard
            lines={receiptLines}
            isSampleOrder={isSampleOrder}
            subtotal={subtotal}
            total={total}
            orderConfirmed={orderConfirmed}
            onAdjustGrams={onAdjustGrams}
            onRemoveItem={onRemoveItem}
            onConfirmOrder={onConfirmOrder}
            onBrowseMithai={() => onJumpToChapter(3)}
          />
        )}

        {/* Chapter 6: Store Location & Directions */}
        {chapterId === 6 && <LocationMapCard />}
      </div>

      {/* Discreet Right-Edge Chapter Jump Navigation Rail (Desktop) */}
      <nav
        aria-label="Story chapters"
        className="fixed right-4 top-1/2 z-30 hidden lg:flex -translate-y-1/2 flex-col items-end gap-2.5 pointer-events-auto"
      >
        {CHAPTERS.map((ch) => {
          const isActive = ch.id === chapterId;
          return (
            <button
              key={ch.id}
              type="button"
              onClick={() => onJumpToChapter(ch.id)}
              aria-label={`Jump to chapter ${ch.id}: ${ch.label}`}
              aria-current={isActive ? 'step' : undefined}
              className="group flex items-center gap-2 py-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F4B41A] rounded cursor-pointer"
            >
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium tracking-wider transition-opacity ${
                  isActive
                    ? 'text-[#F4B41A] opacity-100 border border-[#E5A93C]/35'
                    : 'text-[#FAF6EE]/90 opacity-0 group-hover:opacity-100'
                }`}
                style={{ backgroundColor: 'rgba(8, 22, 16, 0.84)' }}
              >
                {ch.label}
              </span>
              <span
                className={`block rounded-full transition-all ${
                  isActive
                    ? 'h-5 w-1.5 bg-[#F4B41A]'
                    : 'h-2 w-1.5 bg-[#FAF6EE]/40 group-hover:bg-[#E5A93C]'
                }`}
              />
            </button>
          );
        })}
      </nav>

      {/* Screen-reader live state summary for active showcase tray */}
      <span className="sr-only" aria-live="polite">
        Chapter {chapterId} active{chapterId === 3 ? `: viewing ${activeSweet.name}` : ''}.
      </span>
    </div>
  );
}
