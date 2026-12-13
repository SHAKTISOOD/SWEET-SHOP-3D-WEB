import { Check, Clock, Copy, MapPin, Navigation } from 'lucide-react';
import { useState } from 'react';
import { SHOP_INFO } from '../data/sweets';

export function LocationMapCard() {
  const [directionsOpen, setDirectionsOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopyAddress = async () => {
    const fullText = `${SHOP_INFO.brandName} — ${SHOP_INFO.addressLine1}, ${SHOP_INFO.addressLine2} (${SHOP_INFO.coordinates})`;
    try {
      await navigator.clipboard.writeText(fullText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    }
  };

  return (
    <section className="w-full max-w-[430px] pointer-events-auto" aria-label="Store location and directions">
      <p className="text-xs font-semibold tracking-[0.2em] text-[#E5A93C] mb-1.5">
        06 · PATA AUR SAMAY
      </p>
      <h2 className="font-display text-3xl sm:text-4xl font-semibold leading-[1.12] text-[#FAF6EE] text-shadow-hero text-balance">
        Hara shutter, genda ka nishaan.
      </h2>

      {/* Stylized Light-Gold Heritage Map Card */}
      <div className="mt-4 rounded-2xl border border-[#E5A93C]/50 bg-[#F7EEDB] text-[#0B3B2B] shadow-[0_22px_50px_rgba(3,10,7,0.62)] overflow-hidden">
        {/* Stylized Vector Map of Johari Bazaar */}
        <div className="relative h-44 w-full bg-[#EFE0BE] overflow-hidden border-b border-[#0B3B2B]/15">
          <svg
            viewBox="0 0 420 180"
            className="h-full w-full"
            role="img"
            aria-label="Stylized map showing SWEET SHOP at Shop No. 14, Johari Bazaar"
          >
            {/* City blocks */}
            <rect width="420" height="180" fill="#F2E4C4" />
            <rect x="18" y="16" width="96" height="58" rx="6" fill="#E6D2A6" />
            <rect x="134" y="16" width="128" height="52" rx="6" fill="#E6D2A6" />
            <rect x="282" y="16" width="118" height="60" rx="6" fill="#E6D2A6" />
            <rect x="18" y="96" width="102" height="66" rx="6" fill="#E6D2A6" />
            <rect x="140" y="96" width="118" height="66" rx="6" fill="#DFC794" />
            <rect x="278" y="96" width="122" height="66" rx="6" fill="#E6D2A6" />

            {/* Golden Market Roads */}
            <path d="M 0 84 L 420 84" stroke="#FAF6EE" strokeWidth="14" />
            <path d="M 0 84 L 420 84" stroke="#E5A93C" strokeWidth="2" strokeDasharray="6 6" />
            <path d="M 126 0 L 126 180" stroke="#FAF6EE" strokeWidth="10" />
            <path d="M 270 0 L 270 180" stroke="#FAF6EE" strokeWidth="10" />

            {/* Heritage Chowk roundabout */}
            <circle cx="270" cy="84" r="14" fill="#E5A93C" opacity="0.35" />
            <circle cx="270" cy="84" r="6" fill="#0B3B2B" />

            {/* Street Labels */}
            <text
              x="34"
              y="88"
              fill="#70511B"
              fontSize="8.5"
              fontWeight="700"
              letterSpacing="1.2"
            >
              JOHARI BAZAAR ROAD
            </text>
            <text x="292" y="88" fill="#70511B" fontSize="8" fontWeight="600">
              MAIN MARKET
            </text>

            {/* SWEET SHOP Pin */}
            <g transform="translate(200, 62)">
              <circle cx="0" cy="18" r="18" fill="#E5A93C" opacity="0.26" />
              <path
                d="M 0 -22 C -12 -22 -20 -13 -20 -2 C -20 11 0 22 0 22 C 0 22 20 11 20 -2 C 20 -13 12 -22 0 -22 Z"
                fill="#0B3B2B"
                stroke="#F4B41A"
                strokeWidth="2.5"
              />
              <text
                x="0"
                y="2"
                textAnchor="middle"
                fill="#F4B41A"
                fontSize="11"
                fontWeight="700"
                fontFamily="Playfair Display, Georgia, serif"
              >
                SS
              </text>
            </g>

            {/* Map Callout Tag */}
            <g transform="translate(226, 36)">
              <rect
                x="0"
                y="0"
                width="106"
                height="26"
                rx="6"
                fill="#0B3B2B"
                stroke="#E5A93C"
                strokeWidth="1"
              />
              <text
                x="53"
                y="16"
                textAnchor="middle"
                fill="#FAF6EE"
                fontSize="9.5"
                fontWeight="700"
                letterSpacing="0.8"
              >
                SWEET SHOP
              </text>
            </g>
          </svg>
        </div>

        {/* Store Details + Working Get Directions Button */}
        <div className="p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-display text-lg font-bold text-[#0B3B2B]">
                {SHOP_INFO.brandName}
              </p>
              <p className="mt-1 flex items-center gap-1.5 text-xs font-medium text-[#0B3B2B]/80">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-[#B37817]" aria-hidden="true" />
                <span>
                  {SHOP_INFO.addressLine1}, {SHOP_INFO.addressLine2}
                </span>
              </p>
              <p className="mt-1 flex items-center gap-1.5 text-xs font-medium text-[#0B3B2B]/75">
                <Clock className="h-3.5 w-3.5 shrink-0 text-[#B37817]" aria-hidden="true" />
                <span>{SHOP_INFO.hours}</span>
              </p>
            </div>

            <button
              type="button"
              onClick={() => setDirectionsOpen((v) => !v)}
              aria-expanded={directionsOpen}
              data-testid="get-directions-button"
              className="flex items-center gap-1.5 rounded-lg bg-[#0B3B2B] px-3.5 py-2.5 text-xs font-bold text-[#F4B41A] transition-colors hover:bg-[#134E3A] shrink-0 whitespace-nowrap cursor-pointer"
            >
              <Navigation className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{directionsOpen ? 'Hide Route' : 'Get Directions'}</span>
            </button>
          </div>

          {/* Expandable Landmark Directions Panel */}
          {directionsOpen && (
            <div
              data-testid="directions-panel"
              className="mt-3.5 rounded-xl border border-[#0B3B2B]/15 bg-[#FAF6EE] p-3 text-xs text-[#0B3B2B]"
            >
              <p className="font-bold text-[#0B3B2B]">Landmark Route to SWEET SHOP</p>
              <ol className="mt-1.5 space-y-1 text-[#0B3B2B]/80 list-decimal list-inside">
                <li>Enter Johari Bazaar from Main Market Archway (200m straight).</li>
                <li>Pass the pale-blue corner kirana store on your left.</li>
                <li>Look for the emerald green shutter &amp; marigold garlands — Shop No. 14.</li>
              </ol>
              <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-[#0B3B2B]/12 pt-2">
                <span className="text-[11px] font-medium text-[#0B3B2B]/70 tabular-nums">
                  GPS: {SHOP_INFO.coordinates}
                </span>
                <button
                  type="button"
                  onClick={handleCopyAddress}
                  className="flex items-center gap-1 rounded-md bg-[#E5A93C]/25 px-2.5 py-1 text-[11px] font-bold text-[#0B3B2B] hover:bg-[#E5A93C]/40 cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="h-3 w-3" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" aria-hidden="true" />
                      <span>Copy Address</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
