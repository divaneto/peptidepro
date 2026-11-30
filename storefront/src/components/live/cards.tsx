import Link from "next/link"
import type { Certificate } from "@/lib/data"
import type { Article } from "@/lib/content"
import { shortDate } from "@/lib/format"
import { ROUTES } from "@/lib/routes"

/** Category tile (home page "Browse by category") — live markup. */
export function CategoryCard({ handle, name, count }: { handle: string; name: string; count: number }) {
  return (
    <Link style={{ display: "block", color: "var(--text-primary)" }} href={ROUTES.category(handle)}>
      <span data-tilt="glow" style={{ position: "relative", overflow: "hidden", isolation: "isolate", display: "flex", alignItems: "center", justifyContent: "center", height: "180px", borderRadius: "var(--radius-md)", background: "var(--surface-sunken)", border: "1px solid var(--border-light)", fontFamily: "var(--font-mono)", fontSize: "var(--text-micro)", color: "var(--text-secondary)" }}>{name.toUpperCase()}</span>
      <span style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginTop: "14px" }}>
        <h3 style={{ fontSize: "var(--text-card-title)", fontWeight: "var(--weight-medium)", margin: "0" }}>{name}</h3>
        <span style={{ fontFamily: "var(--font-mono)", fontSize: "var(--text-small)", color: "var(--text-secondary)" }}>{count}</span>
      </span>
    </Link>
  )
}

/** Learn guide card — live markup. */
export function ArticleCard({ article: a }: { article: Article }) {
  return (
    <Link style={{ display: "block", color: "var(--text-primary)" }} href={ROUTES.guide(a.slug)}>
      <span data-tilt="glow" style={{ position: "relative", overflow: "hidden", isolation: "isolate", display: "flex", alignItems: "center", justifyContent: "center", height: "200px", borderRadius: "var(--radius-md)", background: "var(--surface-sunken)", ...(a.image ? { backgroundImage: `url("${a.image}")` } : {}), backgroundSize: "cover", backgroundPosition: "50% 50%", border: "1px solid var(--border-light)" }} />
      <span style={{ display: "block", fontFamily: "var(--font-mono)", fontSize: "var(--text-micro)", letterSpacing: "var(--tracking-eyebrow)", color: "var(--text-secondary)", marginTop: "16px" }}>{a.category.toUpperCase()}</span>
      <h3 style={{ display: "block", fontSize: "var(--text-card-title)", fontWeight: "var(--weight-medium)", letterSpacing: "var(--tracking-title)", margin: "8px 0 0", maxWidth: "26ch" }}>{a.title}</h3>
      <span style={{ display: "block", fontFamily: "var(--font-mono)", fontSize: "var(--text-caption)", color: "var(--text-secondary)", marginTop: "8px" }}>{a.minutes} MIN READ</span>
    </Link>
  )
}

/** "Recent batch releases" row — live markup. */
export function ReleaseRow({ cert: c }: { cert: Certificate }) {
  return (
    <Link style={{ display: "grid", gridTemplateColumns: "minmax(0,1.4fr) minmax(0,1fr) auto auto", gap: "16px", alignItems: "center", padding: "16px 22px", borderBottom: "1px solid var(--border-light)", color: "var(--text-primary)" }} href={ROUTES.coaLot(c.lot_number)}><span style={{ fontSize: "var(--text-small)", fontWeight: 500 }}>{c.product_title}</span><span style={{ fontFamily: "var(--font-mono)", fontSize: "var(--text-micro)", color: "var(--text-secondary)" }}>{c.lot_number}</span><span style={{ fontFamily: "var(--font-mono)", fontSize: "var(--text-micro)", color: "var(--success)" }}>{c.purity ? `${c.purity}%` : "—"}</span><span style={{ fontFamily: "var(--font-mono)", fontSize: "var(--text-micro)", color: "var(--text-muted)", whiteSpace: "nowrap" }}>{shortDate(c.issued_at)}</span></Link>
  )
}
