import type { CSSProperties } from "react"

/** Shapes the live SiteNavClient receives from the site layout. */
export type NavProduct = {
  href: string
  name: string
  /** Lot / batch label shown above the name (e.g. "R20260712" or "AWAITING LAB"). */
  sku: string
  /** Compound class line under the name (e.g. "Research peptide"). */
  klass: string
  /** Purity label (e.g. "99%"), or "" when not yet tested. */
  purity: string
  /** Full image URL (replaces the live `ROUTES.media(imageKey)`), or null to render the "VIAL" placeholder. */
  imageUrl: string | null
}

export type NavArticle = {
  href: string
  title: string
  /** Read-time label, e.g. "7 MIN". */
  read: string
}

/** Desktop nav link style (live `d`). */
export const NAV_LINK_STYLE: CSSProperties = {
  display: "block",
  padding: "10px 14px",
  color: "var(--text-primary)",
  fontSize: "var(--text-caption)",
}

/** Header icon button style (live `c`). */
export const ICON_BTN_STYLE: CSSProperties = {
  width: 44,
  height: 44,
  display: "grid",
  placeItems: "center",
  border: "none",
  borderRadius: 8,
  cursor: "pointer",
  color: "var(--text-primary)",
  transition:
    "background var(--duration-standard) var(--ease-standard),transform var(--duration-standard) var(--ease-standard)",
}

/** Mega-menu glass panel style (live `p`). */
export const PANEL_STYLE: CSSProperties = {
  background: "rgba(251,250,254,0.92)",
  backdropFilter: "blur(26px) saturate(180%)",
  WebkitBackdropFilter: "blur(26px) saturate(180%)",
  border: "1px solid rgba(255,255,255,0.6)",
  borderRadius: "var(--radius-md)",
  boxShadow: "0 18px 48px -22px rgba(23,16,43,0.3)",
  padding: 7,
}

/**
 * True when a search query looks like a lot number (live inline helper):
 * contains "/" or, normalised (o→0, i/l→1, s→5, b→8), matches a known lot key.
 */
export function looksLikeLot(query: string, lotKeys: string[] = []): boolean {
  const t = query.trim()
  if (t.length < 2) return false
  if (t.includes("/")) return true
  return lotKeys.includes(
    t
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "")
      .replace(/o/g, "0")
      .replace(/[il]/g, "1")
      .replace(/s/g, "5")
      .replace(/b/g, "8"),
  )
}
