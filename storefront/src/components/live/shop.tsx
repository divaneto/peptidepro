import type { CSSProperties, ReactNode } from "react"

/**
 * Building blocks for the transactional pages (basket, checkout, orders, account),
 * using the live site's page shell and its stylesheet classes
 * (hpl-fields, hpl-radio, hpl-ruo-box, hpl-coupon, hpl-order-details, woocommerce-*).
 */

export const BTN_PRIMARY: CSSProperties = { display: "inline-flex", alignItems: "center", justifyContent: "center", height: "52px", padding: "0 28px", borderRadius: "var(--radius-pill)", fontSize: "var(--text-small)", fontWeight: "var(--weight-medium)", border: "none", cursor: "pointer" }
export const BTN_OUTLINE: CSSProperties = { display: "inline-flex", alignItems: "center", justifyContent: "center", height: "44px", padding: "0 24px", borderRadius: "var(--radius-pill)", fontSize: "var(--text-small)", fontWeight: "var(--weight-medium)", cursor: "pointer" }
export const EYEBROW: CSSProperties = { fontFamily: "var(--font-mono)", fontSize: "var(--text-micro)", letterSpacing: "var(--tracking-eyebrow)", color: "var(--text-secondary)" }
export const PANEL: CSSProperties = { background: "var(--surface)", border: "1px solid var(--border-light)", borderRadius: "var(--radius-md)", padding: "24px" }
export const MONO_SMALL: CSSProperties = { fontFamily: "var(--font-mono)", fontSize: "var(--text-small)" }

/** Live page shell: tinted band, eyebrow, light display heading, lead paragraph. */
export function PageShell({ eyebrow, title, intro, children, width = 1240 }: { eyebrow: string; title: ReactNode; intro?: ReactNode; children?: ReactNode; width?: number }) {
  return (
    <div style={{ padding: "calc(116px + var(--hpl-maintenance-notice-height)) 24px clamp(46px,6.1vw,88px)", minHeight: "50vh" }}>
      <div style={{ maxWidth: `${width}px`, margin: "0 auto" }}>
        <div style={EYEBROW}>{eyebrow}</div>
        <h1 style={{ fontSize: "var(--text-display)", lineHeight: "var(--leading-display)", fontWeight: "var(--weight-light)", letterSpacing: "var(--tracking-display)", margin: "14px 0 0" }}>{title}</h1>
        {intro ? <p style={{ fontSize: "var(--text-lead)", color: "var(--text-secondary)", margin: "14px 0 0", maxWidth: "52ch" }}>{intro}</p> : null}
        {children}
      </div>
    </div>
  )
}

/** Two-column checkout/basket grid (stacks on small screens via data-m="cols2"). */
export function TwoCol({ main, aside }: { main: ReactNode; aside: ReactNode }) {
  return (
    <div data-m="split" style={{ display: "grid", gridTemplateColumns: "minmax(0,1.5fr) minmax(0,1fr)", gap: "clamp(24px,4vw,56px)", alignItems: "start", marginTop: "36px" }}>
      <div style={{ minWidth: 0 }}>{main}</div>
      <aside data-m="sticky" style={{ minWidth: 0, position: "sticky", top: "120px" }}>{aside}</aside>
    </div>
  )
}

export function TotalsRow({ label, value, strong, muted }: { label: ReactNode; value: ReactNode; strong?: boolean; muted?: boolean }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", gap: "12px", padding: strong ? "14px 0 0" : "6px 0", marginTop: strong ? "8px" : 0, borderTop: strong ? "1px solid var(--border-light)" : undefined, fontSize: strong ? "var(--text-body)" : "var(--text-small)", fontWeight: strong ? "var(--weight-medium)" : undefined, color: muted ? "var(--text-secondary)" : undefined }}>
      <span>{label}</span>
      <span style={{ fontFamily: "var(--font-mono)" }}>{value}</span>
    </div>
  )
}

/** WooCommerce-style notice, styled by the live CSS (.hpl-notices .woocommerce-*). */
export function Notice({ kind = "info", children }: { kind?: "info" | "error" | "message"; children: ReactNode }) {
  return (
    <div className="hpl-notices">
      <div className={`woocommerce-${kind}`} role={kind === "error" ? "alert" : "status"}>{children}</div>
    </div>
  )
}
