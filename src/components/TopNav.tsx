import { ShoppingBag } from 'lucide-react';
import { SHOP_INFO } from '../data/sweets';

interface TopNavProps {
  itemCount: number;
  formattedTotal: string;
  onBrandClick: () => void;
  onThailaClick: () => void;
}

export function TopNav({
  itemCount,
  formattedTotal,
  onBrandClick,
  onThailaClick,
}: TopNavProps) {
  return (
    <header className="fixed top-4 left-1/2 z-40 w-[calc(100vw-1.5rem)] max-w-[1180px] -translate-x-1/2 pointer-events-auto">
      <div
        className="flex items-center justify-between gap-4 rounded-full border border-[#E5A93C]/30 px-3.5 py-2 sm:px-5 sm:py-2.5 shadow-[0_12px_36px_rgba(4,12,8,0.45)]"
        style={{ backgroundColor: 'rgba(9, 26, 19, 0.88)' }}
      >
        {/* Left: Circular Gold SS Emblem + SWEET SHOP */}
        <button
          type="button"
          onClick={onBrandClick}
          className="flex items-center gap-2.5 sm:gap-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5A93C] rounded-full shrink-0"
          aria-label="SWEET SHOP — Return to storefront"
        >
          <span className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full bg-gradient-to-br from-[#F7D272] via-[#E5A93C] to-[#B67B16] text-[#0B3B2B] font-display text-sm sm:text-base font-bold tracking-tight ring-1 ring-[#FFF1C2]/70 shrink-0">
            {SHOP_INFO.monogram}
          </span>
          <span className="flex flex-col leading-none">
            <span className="font-display text-sm sm:text-base font-bold tracking-wide text-[#FAF6EE] whitespace-nowrap">
              {SHOP_INFO.brandName}
            </span>
            <span className="mt-0.5 text-[10px] sm:text-[11px] font-medium tracking-[0.14em] text-[#E5A93C]/90 whitespace-nowrap">
              {SHOP_INFO.subtitle}
            </span>
          </span>
        </button>

        {/* Center: Clean unboxed heritage status text */}
        <div className="hidden md:flex items-center gap-2.5 text-xs tracking-[0.14em] text-[#FAF6EE]/80 whitespace-nowrap">
          <span>FRESH BATCHES TODAY</span>
          <span aria-hidden="true" className="text-[#E5A93C]/60">
            ·
          </span>
          <span className="text-[#E5A93C]">EST. {SHOP_INFO.established}</span>
        </div>

        {/* Right: Interactive Gold THAILA Pill Button */}
        <button
          type="button"
          onClick={onThailaClick}
          data-testid="thaila-nav-button"
          className="flex items-center gap-2 rounded-full bg-gradient-to-r from-[#E5A93C] to-[#F4B41A] px-3.5 py-2 sm:px-4.5 sm:py-2 text-xs sm:text-sm font-bold text-[#0B3B2B] shadow-[0_4px_16px_rgba(229,169,60,0.35)] transition-transform duration-150 hover:scale-[1.03] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FAF6EE] whitespace-nowrap shrink-0 cursor-pointer"
        >
          <ShoppingBag className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="tabular-nums">
            THAILA ({itemCount})
            {itemCount > 0 ? ` · ${formattedTotal}` : ''}
          </span>
        </button>
      </div>
    </header>
  );
}
