import Link from "next/link"
import type { ProductView } from "@/lib/catalog"

/**
 * Product card — markup and inline styles copied from the live site
 * (`a.hpl-card`, light tone on /products, dark tone on the home page).
 */
export default function ProductCard({ product: p, tone = "light" }: { product: ProductView; tone?: "light" | "dark" }) {
  const dark = tone === "dark"
  return (
    <Link
      className="hpl-card"
      data-tone={tone}
      data-tilt="soft"
      style={{ position: "relative", overflow: "hidden", isolation: "isolate", willChange: "transform", transformStyle: "preserve-3d", transform: "perspective(1100px)", display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", borderRadius: "var(--radius-md)", padding: "22px 20px 20px", height: "100%", color: dark ? "var(--text-on-dark)" : "var(--text-primary)", transitionProperty: "background,transform,box-shadow,border-color", transitionDuration: "320ms", transitionTimingFunction: "var(--ease-physical)" }}
      href={p.href}
    >
      <span className="hpl-card-shine" data-shine={dark ? "true" : "light"} style={{ position: "absolute", inset: "0", pointerEvents: "none", zIndex: 2, borderRadius: "var(--radius-md)", opacity: 0, mixBlendMode: dark ? "screen" : "multiply", transition: "opacity 320ms ease" }} />
      <span className="hpl-card-plate" style={{ display: "block", width: "100%", overflow: "hidden", borderRadius: "8px" }}>
        <span className="hpl-card-img" style={{ display: "grid", placeItems: "center", height: "190px", ...(p.imageUrl ? { backgroundImage: `url("${p.imageUrl}")` } : {}), backgroundSize: "cover", backgroundPosition: "50% 50%", transition: "transform 240ms cubic-bezier(0.22,1,0.36,1)", fontFamily: "var(--font-mono)", fontSize: "var(--text-micro)", color: dark ? "var(--text-on-dark-secondary)" : "var(--text-muted)", textAlign: "center", padding: "12px" }}>
          {p.imageUrl ? null : "VIAL"}
        </span>
      </span>
      <span style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", marginTop: "16px", minHeight: "16px", fontFamily: "var(--font-mono)", fontSize: "var(--text-micro)", letterSpacing: "0.06em", color: dark ? "var(--text-on-dark-secondary)" : "var(--text-secondary)" }}>
        {p.inStock ? "IN STOCK" : "OUT OF STOCK"}
      </span>
      <h3 style={{ display: "block", fontSize: "var(--text-card-title)", fontWeight: "var(--weight-medium)", letterSpacing: "var(--tracking-title)", margin: "6px 0 0" }}>{p.name}</h3>
      <span style={{ display: "block", fontSize: "var(--text-caption)", color: dark ? "var(--text-on-dark-secondary)" : "var(--text-secondary)", marginTop: "6px" }}>{p.klass}</span>
      <span style={{ display: "flex", alignItems: "baseline", justifyContent: "center", gap: "12px", marginTop: "14px", fontFamily: "var(--font-mono)", fontSize: "var(--text-caption)" }}>
        {p.purity && (
          <>
            <span style={{ color: dark ? "var(--success-on-dark)" : "var(--success)" }}>{p.purity}</span>
            <span style={{ color: dark ? "var(--text-on-dark-muted)" : "var(--border-accent)" }}>·</span>
          </>
        )}
        <span className="hpl-card-price" style={{ color: dark ? "var(--text-on-dark)" : "var(--text-primary)", fontSize: "var(--text-body)" }}>{p.primary.priceText}</span>
      </span>
      <span style={{ display: "block", marginTop: "6px", minHeight: "15px", fontFamily: "var(--font-mono)", fontSize: "var(--text-micro)", color: dark ? "var(--text-on-dark-secondary)" : "var(--text-secondary)" }}>
        {p.lot ? `LOT ${p.lot}` : null}
      </span>
      <span style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "6px", width: "100%", marginTop: "auto", paddingTop: "18px" }}>
        <span className="hpl-card-btn" style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "6px", width: "100%", height: "44px", borderRadius: "var(--radius-pill)", fontSize: "var(--text-small)", fontWeight: "var(--weight-medium)", transitionProperty: "background,color,border-color", transitionDuration: "240ms" }}>
          View compound
          <span className="hpl-arrow" style={{ display: "inline-block", overflow: "hidden", transition: "max-width var(--duration-standard) var(--ease-standard),opacity var(--duration-standard) var(--ease-standard)" }}>→</span>
        </span>
      </span>
    </Link>
  )
}
