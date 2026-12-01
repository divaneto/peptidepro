import type { Metadata } from "next"
import Link from "next/link"
import ProductCard from "@/components/live/ProductCard"
import { getCatalog, getCertificates } from "@/lib/catalog"
import { ARTICLES } from "@/lib/content"
import { normaliseLot } from "@/lib/format"
import { ROUTES } from "@/lib/routes"

export const metadata: Metadata = { title: "Search", robots: { index: false, follow: true } }
export const dynamic = "force-dynamic"

/** Search — markup converted from the live /search page. */
export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const q = ((await searchParams).q || "").trim().slice(0, 100)
  const needle = q.toLowerCase()
  const [catalog, allCerts] = q ? await Promise.all([getCatalog(), getCertificates()]) : [[], []]
  const compounds = catalog.filter((p) => p.name.toLowerCase().includes(needle) || (p.klass || "").toLowerCase().includes(needle))
  const key = normaliseLot(q)
  const certs = allCerts.filter((c) => c.status !== "pending" && key.length >= 3 && c.lot_key.includes(key))
  const guides = q ? ARTICLES.filter((a) => a.title.toLowerCase().includes(needle)) : []
  const total = compounds.length + certs.length + guides.length
  return (
    <>
<div style={{ background: "var(--surface-tint)", padding: "calc(116px + var(--hpl-maintenance-notice-height)) 24px clamp(20px,2.6vw,38px)" }}><div style={{ maxWidth: "1240px", margin: "0 auto" }}><div style={{ fontFamily: "var(--font-mono)", fontSize: "var(--text-micro)", letterSpacing: "var(--tracking-eyebrow)", color: "var(--text-secondary)" }}>SEARCH</div><h1 style={{ fontSize: "var(--text-display)", lineHeight: "var(--leading-display)", fontWeight: "var(--weight-light)", letterSpacing: "var(--tracking-display)", margin: "14px 0 0" }}>{q ? `“${q}”` : "Search"}</h1><p style={{ fontSize: "var(--text-lead)", lineHeight: "var(--leading-body)", color: "var(--text-secondary)", margin: "14px 0 0", maxWidth: "62ch" }}>{q ? `${total} result${total === 1 ? "" : "s"} across compounds, certificates and guides.` : "Search compounds, lot numbers and guides."}</p><form style={{ display: "flex", gap: "10px", marginTop: "26px", maxWidth: "560px" }} action="/search" method="get"><input type="search" placeholder="Compound or lot number" aria-label="Search" style={{ flex: 1, height: "52px", borderRadius: "var(--radius-pill)", border: "1px solid var(--border-light)", background: "var(--surface)", padding: "0 22px", fontFamily: "var(--font-sans)", fontSize: "var(--text-small)" }} name="q" defaultValue={q} /><button className="hpl-btn-primary" type="submit" style={{ height: "52px", padding: "0 26px", borderRadius: "var(--radius-pill)", border: "none", cursor: "pointer", fontSize: "var(--text-small)", fontWeight: "var(--weight-medium)" }}>Search</button></form></div></div><div style={{ background: "var(--surface-tint)", padding: "clamp(24px,3vw,44px) 24px clamp(46px,6.1vw,88px)", minHeight: "40vh" }}><div style={{ maxWidth: "1240px", margin: "0 auto", display: "grid", gap: "44px" }}>{q && total === 0 && (<div style={{ border: "1px dashed var(--border-accent)", borderRadius: "var(--radius-md)", padding: "clamp(21px,2.8vw,40px)", textAlign: "center" }}><div style={{ fontSize: "var(--text-subheading)", fontWeight: "var(--weight-light)" }}>Nothing matched “{q}”.</div><p style={{ fontSize: "var(--text-small)", color: "var(--text-secondary)", margin: "12px auto 0", maxWidth: "52ch" }}>{"If you are looking for a certificate, try the "}<Link style={{ color: "var(--brand)" }} href="/coa-library">COA library</Link>{" — it forgives capitals, spacing and punctuation. Otherwise browse "}<Link style={{ color: "var(--brand)" }} href="/products">all compounds</Link>.</p></div>)}
{compounds.length > 0 && (<section><h2 style={{ fontFamily: "var(--font-mono)", fontSize: "var(--text-micro)", letterSpacing: "var(--tracking-eyebrow)", color: "var(--text-secondary)", margin: "0" }}>Compounds</h2><div data-m="cols3" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(260px,100%),1fr))", gap: "24px", marginTop: "14px" }}>{compounds.map((p) => <ProductCard key={p.slug} product={p} />)}</div></section>)}
{certs.length > 0 && (<section><h2 style={{ fontFamily: "var(--font-mono)", fontSize: "var(--text-micro)", letterSpacing: "var(--tracking-eyebrow)", color: "var(--text-secondary)", margin: "0" }}>Certificates</h2><div style={{ display: "grid", gap: "0", marginTop: "14px" }}>{certs.map((c) => (<Link key={c.id} style={{ padding: "14px 0", borderBottom: "1px solid var(--border-light)", fontSize: "var(--text-small)", color: "var(--text-primary)" }} href={ROUTES.coaLot(c.lot_number)}>{c.lot_number} · {c.product_title}</Link>))}</div></section>)}
{guides.length > 0 && (<section><h2 style={{ fontFamily: "var(--font-mono)", fontSize: "var(--text-micro)", letterSpacing: "var(--tracking-eyebrow)", color: "var(--text-secondary)", margin: "0" }}>Guides</h2><div style={{ display: "grid", gap: "0", marginTop: "14px" }}>{guides.map((a) => (<Link key={a.slug} style={{ padding: "14px 0", borderBottom: "1px solid var(--border-light)", fontSize: "var(--text-small)", color: "var(--text-primary)" }} href={ROUTES.guide(a.slug)}>{a.title}</Link>))}</div></section>)}</div></div>
    </>
  )
}
