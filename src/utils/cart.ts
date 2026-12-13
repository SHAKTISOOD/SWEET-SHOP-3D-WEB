import { ALL_SWEETS, WeightGrams } from '../data/sweets';

export interface CartEntry {
  sweetId: string;
  grams: number;
}

export interface CartLineItem {
  sweetId: string;
  name: string;
  hindiName: string;
  grams: number;
  weightLabel: string;
  pricePerKg: number;
  lineTotal: number;
}

export interface CartState {
  entries: CartEntry[];
  hasUserCustomized: boolean;
}

/**
 * Default sample order shown on the receipt until the user selects items themselves.
 */
export const DEFAULT_SAMPLE_ENTRIES: CartEntry[] = [
  { sweetId: 'kaju-katli', grams: 1000 },
  { sweetId: 'besan-barfi', grams: 500 },
  { sweetId: 'gulab-jamun', grams: 500 },
];

export function createInitialCartState(): CartState {
  return {
    entries: [],
    hasUserCustomized: false,
  };
}

export function formatWeight(grams: number): string {
  if (grams >= 1000) {
    const kg = grams / 1000;
    return Number.isInteger(kg) ? `${kg} kg` : `${kg.toFixed(2).replace(/\.?0+$/, '')} kg`;
  }
  return `${grams}g`;
}

export function formatINR(amount: number): string {
  const rounded = Math.round(amount);
  return `₹${rounded.toLocaleString('en-IN')}`;
}

export function calculateLinePrice(pricePerKg: number, grams: number): number {
  return Math.round((pricePerKg * grams) / 1000);
}

/**
 * Sets or updates a sweet's weight in the user's live Thaila cart.
 * Clicking a weight pill selects that exact weight for the sweet (or increments Jalebi if additive).
 */
export function setSweetWeight(
  state: CartState,
  sweetId: string,
  grams: WeightGrams,
  additive = false,
): CartState {
  const existingIndex = state.entries.findIndex((e) => e.sweetId === sweetId);
  const nextEntries = [...state.entries];

  if (existingIndex >= 0) {
    const current = nextEntries[existingIndex];
    nextEntries[existingIndex] = {
      sweetId,
      grams: additive ? current.grams + grams : grams,
    };
  } else {
    nextEntries.push({ sweetId, grams });
  }

  return {
    entries: nextEntries,
    hasUserCustomized: true,
  };
}

export function removeSweetFromCart(state: CartState, sweetId: string): CartState {
  const baseEntries = state.hasUserCustomized ? state.entries : DEFAULT_SAMPLE_ENTRIES;
  return {
    entries: baseEntries.filter((e) => e.sweetId !== sweetId),
    hasUserCustomized: true,
  };
}

export function adjustSweetGrams(state: CartState, sweetId: string, deltaGrams: number): CartState {
  const baseEntries = state.hasUserCustomized ? state.entries : DEFAULT_SAMPLE_ENTRIES;
  const nextEntries: CartEntry[] = [];

  for (const entry of baseEntries) {
    if (entry.sweetId === sweetId) {
      const updated = entry.grams + deltaGrams;
      if (updated >= 250) {
        nextEntries.push({ sweetId, grams: updated });
      }
    } else {
      nextEntries.push(entry);
    }
  }

  return {
    entries: nextEntries,
    hasUserCustomized: true,
  };
}

export function clearCart(): CartState {
  return {
    entries: [],
    hasUserCustomized: true,
  };
}

export function resolveLineItems(entries: CartEntry[]): CartLineItem[] {
  const items: CartLineItem[] = [];
  for (const entry of entries) {
    const sweet = ALL_SWEETS.find((s) => s.id === entry.sweetId);
    if (!sweet || entry.grams <= 0) continue;
    items.push({
      sweetId: sweet.id,
      name: sweet.name,
      hindiName: sweet.hindiName,
      grams: entry.grams,
      weightLabel: formatWeight(entry.grams),
      pricePerKg: sweet.pricePerKg,
      lineTotal: calculateLinePrice(sweet.pricePerKg, entry.grams),
    });
  }
  return items;
}

export function getHeaderThailaSummary(state: CartState): {
  itemCount: number;
  totalAmount: number;
  formattedTotal: string;
} {
  const lines = resolveLineItems(state.entries);
  const totalAmount = lines.reduce((sum, line) => sum + line.lineTotal, 0);
  return {
    itemCount: lines.length,
    totalAmount,
    formattedTotal: formatINR(totalAmount),
  };
}

/**
 * Returns the bill lines for Chapter 5. Uses the default sample order only if the user hasn't
 * interacted with the cart yet; otherwise strictly reflects the user's live Thaila.
 */
export function getReceiptSummary(state: CartState): {
  lines: CartLineItem[];
  isSampleOrder: boolean;
  subtotal: number;
  total: number;
  formattedSubtotal: string;
  formattedTotal: string;
} {
  const isSampleOrder = !state.hasUserCustomized;
  const sourceEntries = isSampleOrder ? DEFAULT_SAMPLE_ENTRIES : state.entries;
  const lines = resolveLineItems(sourceEntries);
  const subtotal = lines.reduce((sum, line) => sum + line.lineTotal, 0);

  return {
    lines,
    isSampleOrder,
    subtotal,
    total: subtotal,
    formattedSubtotal: formatINR(subtotal),
    formattedTotal: formatINR(subtotal),
  };
}
