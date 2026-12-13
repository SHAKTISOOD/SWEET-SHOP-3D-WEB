import { CheckCircle2, Minus, Plus, Trash2 } from 'lucide-react';
import { useMemo } from 'react';
import { SHOP_INFO } from '../data/sweets';
import { CartLineItem, formatINR } from '../utils/cart';
import { buildUpiQrMatrix } from '../utils/qrGenerator';

interface BillReceiptCardProps {
  lines: CartLineItem[];
  isSampleOrder: boolean;
  subtotal: number;
  total: number;
  orderConfirmed: boolean;
  onAdjustGrams: (sweetId: string, deltaGrams: number) => void;
  onRemoveItem: (sweetId: string) => void;
  onConfirmOrder: () => void;
  onBrowseMithai: () => void;
}

export function BillReceiptCard({
  lines,
  isSampleOrder,
  subtotal,
  total,
  orderConfirmed,
  onAdjustGrams,
  onRemoveItem,
  onConfirmOrder,
  onBrowseMithai,
}: BillReceiptCardProps) {
  const upiUri = `upi://pay?pa=${SHOP_INFO.upiId}&pn=${encodeURIComponent(SHOP_INFO.brandName)}&am=${total}&cu=INR`;
  const qrMatrix = useMemo(() => buildUpiQrMatrix(upiUri), [upiUri]);

  return (
    <section className="w-full max-w-[440px] pointer-events-auto" aria-label="Lalaji's interactive bill">
      <p className="text-xs font-semibold tracking-[0.2em] text-[#E5A93C] mb-1.5">
        05 · AAPKA HISAB
      </p>
      <h2 className="font-display text-3xl sm:text-4xl font-semibold leading-[1.12] text-[#FAF6EE] text-shadow-hero text-balance">
        Lalaji ne bill bana diya.
      </h2>

      {/* Warm Parchment Paper Receipt */}
      <div className="mt-4 rounded-xl bg-[#FAF6EE] text-[#172820] shadow-[0_22px_50px_rgba(3,10,7,0.62)] border border-[#E5A93C]/50 overflow-hidden">
        {/* Receipt Header */}
        <div className="flex items-center justify-between border-b border-dashed border-[#0B3B2B]/25 bg-[#F3EAD8] px-4 py-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#0B3B2B] text-[#F4B41A] font-display text-xs font-bold ring-1 ring-[#E5A93C]">
              {SHOP_INFO.monogram}
            </span>
            <div>
              <p className="font-display text-sm font-bold tracking-wide text-[#0B3B2B] leading-tight">
                {SHOP_INFO.brandName}
              </p>
              <p className="text-[10px] font-medium tracking-[0.12em] text-[#0B3B2B]/70">
                EST. {SHOP_INFO.established} · JOHARI BAZAAR
              </p>
            </div>
          </div>
          <div className="text-right text-[11px] text-[#0B3B2B]/70 tabular-nums">
            <p className="font-semibold text-[#0B3B2B]">BILL #1965</p>
            <p>{isSampleOrder ? 'Sample Thaila' : 'Live Thaila'}</p>
          </div>
        </div>

        {/* Itemized List */}
        <div className="px-4 py-3 max-h-[190px] overflow-y-auto">
          {lines.length === 0 ? (
            <div className="py-4 text-center">
              <p className="text-sm font-medium text-[#0B3B2B]/75">
                Aapka thaila abhi khali hai.
              </p>
              <button
                type="button"
                onClick={onBrowseMithai}
                className="mt-2.5 rounded-lg bg-[#0B3B2B] px-3.5 py-1.5 text-xs font-semibold text-[#FAF6EE] hover:bg-[#134E3A] cursor-pointer"
              >
                Browse Mithai Counter
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-[#0B3B2B]/12">
              {lines.map((item) => (
                <li
                  key={item.sweetId}
                  className="flex items-center justify-between gap-2 py-2 text-xs sm:text-sm"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-[#0B3B2B] truncate">{item.name}</p>
                    <p className="text-[11px] text-[#0B3B2B]/65 tabular-nums">
                      {item.weightLabel} · {formatINR(item.pricePerKg)}/kg
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => onAdjustGrams(item.sweetId, -250)}
                      aria-label={`Decrease ${item.name} by 250g`}
                      className="flex h-6 w-6 items-center justify-center rounded border border-[#0B3B2B]/25 text-[#0B3B2B] hover:bg-[#0B3B2B]/10 cursor-pointer"
                    >
                      <Minus className="h-3 w-3" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onAdjustGrams(item.sweetId, 250)}
                      aria-label={`Increase ${item.name} by 250g`}
                      className="flex h-6 w-6 items-center justify-center rounded border border-[#0B3B2B]/25 text-[#0B3B2B] hover:bg-[#0B3B2B]/10 cursor-pointer"
                    >
                      <Plus className="h-3 w-3" aria-hidden="true" />
                    </button>
                    <span className="w-16 text-right font-bold text-[#0B3B2B] tabular-nums">
                      {formatINR(item.lineTotal)}
                    </span>
                    <button
                      type="button"
                      onClick={() => onRemoveItem(item.sweetId)}
                      aria-label={`Remove ${item.name}`}
                      className="flex h-6 w-6 items-center justify-center rounded text-[#8C2D19]/75 hover:bg-[#8C2D19]/10 hover:text-[#8C2D19] cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Totals */}
        <div className="border-t border-dashed border-[#0B3B2B]/25 bg-[#F6EFE0] px-4 py-2.5">
          <div className="flex items-center justify-between text-xs text-[#0B3B2B]/75 tabular-nums">
            <span>Subtotal (Pure Desi Ghee Packing)</span>
            <span>{formatINR(subtotal)}</span>
          </div>
          <div className="mt-1 flex items-center justify-between text-base font-bold text-[#0B3B2B] tabular-nums">
            <span>Total Payable</span>
            <span data-testid="receipt-total">{formatINR(total)}</span>
          </div>
        </div>

        {/* UPI QR + Confirm Order CTA */}
        <div className="flex items-center justify-between gap-3 border-t border-[#0B3B2B]/12 px-4 py-3 bg-[#FAF6EE]">
          <div className="flex items-center gap-3 min-w-0">
            <div className="shrink-0 rounded-lg border border-[#0B3B2B]/20 bg-white p-1.5">
              <svg
                viewBox="0 0 21 21"
                className="h-14 w-14"
                role="img"
                aria-label={`UPI QR code for ${SHOP_INFO.brandName}`}
              >
                <rect width="21" height="21" fill="#FFFFFF" />
                {qrMatrix.map((row, rIdx) =>
                  row.map((filled, cIdx) =>
                    filled ? (
                      <rect
                        key={`${rIdx}-${cIdx}`}
                        x={cIdx}
                        y={rIdx}
                        width="1"
                        height="1"
                        fill="#0B3B2B"
                      />
                    ) : null,
                  ),
                )}
              </svg>
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-[#0B3B2B] leading-snug">
                Scan karke THAILA bhejiye
              </p>
              <p className="mt-0.5 text-[11px] font-medium text-[#0B3B2B]/65 truncate">
                UPI: {SHOP_INFO.upiId}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onConfirmOrder}
            disabled={lines.length === 0}
            data-testid="confirm-order-button"
            className={`shrink-0 rounded-lg px-4 py-2.5 text-xs sm:text-sm font-bold transition-all cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap ${
              orderConfirmed
                ? 'bg-[#134E3A] text-[#F4B41A] ring-1 ring-[#E5A93C]'
                : 'bg-[#0B3B2B] text-[#FAF6EE] hover:bg-[#134E3A]'
            }`}
          >
            {orderConfirmed ? 'Order Confirmed' : 'Confirm Order'}
          </button>
        </div>

        {/* Celebratory confirmation banner */}
        {orderConfirmed && (
          <div
            role="status"
            data-testid="order-confirmed-banner"
            className="flex items-center gap-2 bg-[#0B3B2B] px-4 py-2.5 text-xs font-semibold text-[#F4B41A]"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              Dhanyavaad! Lalaji has tied your golden SWEET SHOP box with love.
            </span>
          </div>
        )}
      </div>
    </section>
  );
}
