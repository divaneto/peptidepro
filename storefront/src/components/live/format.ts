/**
 * Formatting helpers ported from the live hplpeptides.ie bundle (webpack module 467).
 * Exports keep the original behaviour exactly; names are readable aliases of the
 * minified ones (up → formatEuro, ej → centsToFixed, zk → formatPurity,
 * Jb → formatSize, sL → formatShortDate, _$ → formatIsoDate).
 */

const euro = new Intl.NumberFormat("en-IE", {
  style: "currency",
  currency: "EUR",
  minimumFractionDigits: 2,
})

/** 3899 → "€38.99" */
export function formatEuro(cents: number): string {
  return euro.format(cents / 100)
}

/** 3899 → "38.99" */
export function centsToFixed(cents: number): string {
  return (cents / 100).toFixed(2)
}

/** "99.4" → "99.4%", "99.4%" → "99.4%", empty/null → null */
export function formatPurity(value: string | null | undefined): string | null {
  const t = value?.trim()
  return t ? (t.endsWith("%") ? t : `${t}%`) : null
}

/** "10" → "10 mg", "5 iu" → "5 IU", "3 ml" → "3 ml", empty/null → null */
export function formatSize(value: string | null | undefined): string | null {
  const t = value?.trim()
  return t
    ? /\b(?:mg|mcg|µg|iu|ml)\b/i.test(t)
      ? t.replace(/\biu\b/gi, "IU")
      : `${t} mg`
    : null
}

const shortDate = new Intl.DateTimeFormat("en-IE", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
})

/** Unix seconds → "05 Mar 2026" (UTC), falsy → null */
export function formatShortDate(unixSeconds: number | null | undefined): string | null {
  return unixSeconds ? shortDate.format(new Date(1000 * unixSeconds)) : null
}

/** Unix seconds → "2026-03-05" (UTC), falsy → null */
export function formatIsoDate(unixSeconds: number | null | undefined): string | null {
  return unixSeconds ? new Date(1000 * unixSeconds).toISOString().slice(0, 10) : null
}
