export interface CevapiWasmExports {
  calcLineTotalCents: (unitCents: number, qty: number, addonsCents: number) => number;
  calcAuGstIncludedCents: (grossCents: number) => number;
  calcComboDiscountCents: (subtotalCents: number, totalItems: number) => number;
  calcCateringQuoteCents: (guests: number, tier: number, addSides: boolean, addDrinks: boolean) => number;
  estimatePrepMinutes: (totalItems: number, isPeak: boolean) => number;
  isWasmActive: boolean;
}

function fallbackCalcLineTotalCents(unitCents: number, qty: number, addonsCents: number): number {
  if (qty <= 0) return 0;
  return (Math.trunc(unitCents) + Math.trunc(addonsCents)) * Math.trunc(qty);
}

function fallbackCalcAuGstIncludedCents(grossCents: number): number {
  if (grossCents <= 0) return 0;
  return Math.floor((Math.trunc(grossCents) + 5) / 11);
}

function fallbackCalcComboDiscountCents(subtotalCents: number, totalItems: number): number {
  if (subtotalCents <= 0 || totalItems < 4) return 0;
  const pct = totalItems >= 8 ? 10 : 5;
  return Math.floor((Math.trunc(subtotalCents) * pct + 50) / 100);
}

function fallbackCalcCateringQuoteCents(
  guests: number,
  tier: number,
  addSides: boolean,
  addDrinks: boolean
): number {
  if (guests <= 0) return 0;
  const basePp = tier === 0 ? 2900 : tier === 1 ? 3900 : 5400;
  const pp = basePp + (addSides ? 700 : 0) + (addDrinks ? 600 : 0);
  const gross = pp * Math.trunc(guests);
  const discountPct = guests >= 150 ? 15 : guests >= 80 ? 10 : guests >= 40 ? 5 : 0;
  if (discountPct === 0) return gross;
  const discount = Math.floor((gross * discountPct + 50) / 100);
  return gross - discount;
}

function fallbackEstimatePrepMinutes(totalItems: number, isPeak: boolean): number {
  if (totalItems <= 0) return 0;
  return Math.min(45, 9 + Math.min(20, Math.trunc(totalItems)) * 2 + (isPeak ? 8 : 0));
}

export const fallbackEngine: CevapiWasmExports = {
  calcLineTotalCents: fallbackCalcLineTotalCents,
  calcAuGstIncludedCents: fallbackCalcAuGstIncludedCents,
  calcComboDiscountCents: fallbackCalcComboDiscountCents,
  calcCateringQuoteCents: fallbackCalcCateringQuoteCents,
  estimatePrepMinutes: fallbackEstimatePrepMinutes,
  isWasmActive: false,
};

let cachedPromise: Promise<CevapiWasmExports> | null = null;

function resolveWasmUrl(): string {
  const base = (import.meta.env.BASE_URL || '/').replace(/\/+$/, '');
  return `${base}/wasm/cevapi_engine.wasm`;
}

export function loadCevapiWasm(): Promise<CevapiWasmExports> {
  if (typeof window === 'undefined' || typeof WebAssembly === 'undefined') {
    return Promise.resolve(fallbackEngine);
  }
  if (cachedPromise) return cachedPromise;

  cachedPromise = (async () => {
    try {
      const url = resolveWasmUrl();
      let instance: WebAssembly.Instance;
      if (typeof WebAssembly.instantiateStreaming === 'function') {
        try {
          const res = await WebAssembly.instantiateStreaming(fetch(url));
          instance = res.instance;
        } catch {
          const resp = await fetch(url);
          if (!resp.ok) return fallbackEngine;
          const buf = await resp.arrayBuffer();
          const res = await WebAssembly.instantiate(buf);
          instance = res.instance;
        }
      } else {
        const resp = await fetch(url);
        if (!resp.ok) return fallbackEngine;
        const buf = await resp.arrayBuffer();
        const res = await WebAssembly.instantiate(buf);
        instance = res.instance;
      }

      const ex = instance.exports as Record<string, Function>;
      if (
        typeof ex.calc_line_total_cents !== 'function' ||
        typeof ex.calc_au_gst_included_cents !== 'function' ||
        typeof ex.calc_combo_discount_cents !== 'function' ||
        typeof ex.calc_catering_quote_cents !== 'function' ||
        typeof ex.estimate_prep_minutes !== 'function'
      ) {
        return fallbackEngine;
      }

      return {
        calcLineTotalCents: (u, q, a) => Number(ex.calc_line_total_cents(BigInt(Math.max(0, Math.trunc(u))), Math.max(0, Math.trunc(q)), BigInt(Math.max(0, Math.trunc(a))))),
        calcAuGstIncludedCents: (g) => Number(ex.calc_au_gst_included_cents(BigInt(Math.max(0, Math.trunc(g))))),
        calcComboDiscountCents: (s, i) => Number(ex.calc_combo_discount_cents(BigInt(Math.max(0, Math.trunc(s))), Math.max(0, Math.trunc(i)))),
        calcCateringQuoteCents: (g, t, s, d) => Number(ex.calc_catering_quote_cents(Math.max(0, Math.trunc(g)), Math.max(0, Math.trunc(t)), s ? 1 : 0, d ? 1 : 0)),
        estimatePrepMinutes: (i, p) => Number(ex.estimate_prep_minutes(Math.max(0, Math.trunc(i)), p ? 1 : 0)),
        isWasmActive: true,
      };
    } catch {
      return fallbackEngine;
    }
  })();

  return cachedPromise;
}

export function formatAud(cents: number): string {
  const safe = Number.isFinite(cents) ? Math.trunc(cents) : 0;
  const neg = safe < 0 ? '-' : '';
  const abs = Math.abs(safe);
  const dollars = Math.floor(abs / 100);
  const rem = String(abs % 100).padStart(2, '0');
  return `${neg}A$${dollars.toLocaleString('en-AU')}.${rem}`;
}
