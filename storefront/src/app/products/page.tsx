import type { Metadata } from "next"
import Link from "next/link"
import type { CSSProperties } from "react"
import ProductCard from "@/components/live/ProductCard"
import SortSelect from "@/components/live/SortSelect"
import { getCatalog, type ProductView } from "@/lib/catalog"
import { CATEGORIES } from "@/lib/config"
import { ROUTES } from "@/lib/routes"

export const metadata: Metadata = {
  title: "Compounds in stock",
  description: "HPLC-tested research peptides with the lot number and purity of each certificate printed on the card.",
  alternates: { canonical: "/products" },
}
export const dynamic = "force-dynamic"

const CHIP_STYLE: CSSProperties = { height: "44px", padding: "0 18px", display: "inline-flex", alignItems: "center", borderRadius: "var(--radius-pill)", fontFamily: "var(--font-sans)", fontSize: "var(--text-small)", fontWeight: "var(--weight-medium)", transition: "background var(--duration-standard) var(--ease-standard),color var(--duration-standard) var(--ease-standard),border-color var(--duration-standard) var(--ease-standard)" }

const purityNum = (p: ProductView) => (p.purity ? parseFloat(p.purity) : -1)

function sortProducts(list: ProductView[], sort: string) {
  const s = [...list]
  switch (sort) {
    case "name": return s.sort((a, b) => a.name.localeCompare(b.name))
    case "price-asc": return s.sort((a, b) => a.primary.price - b.primary.price)
    case "price-desc": return s.sort((a, b) => b.primary.price - a.primary.price)
    case "purity": return s.sort((a, b) => purityNum(b) - purityNum(a))
    default: return s // "Certified first" — the catalogue order set in the admin
  }
}

/** Product listing — markup converted from the live /products page. */
export default async function ProductsPage({ searchParams }: { searchParams: Promise<{ category?: string; sort?: string }> }) {
  const { category, sort = "default" } = await searchParams
  const list = sortProducts(await getCatalog(category ? { category } : {}), sort)
  return (
    <>
<div style={{ background: "var(--surface-tint)", padding: "calc(116px + var(--hpl-maintenance-notice-height)) 24px 0" }}><div style={{ maxWidth: "1240px", margin: "0 auto" }}><div style={{ fontFamily: "var(--font-mono)", fontSize: "var(--text-micro)", letterSpacing: "var(--tracking-eyebrow)", color: "var(--text-secondary)" }}>CATALOGUE</div><h1 style={{ fontSize: "var(--text-display)", lineHeight: "var(--leading-display)", fontWeight: "var(--weight-light)", letterSpacing: "var(--tracking-display)", margin: "14px 0 0" }}>Compounds in stock.</h1><p style={{ fontSize: "var(--text-lead)", lineHeight: "var(--leading-body)", color: "var(--text-secondary)", margin: "14px 0 0", maxWidth: "60ch" }}>{list.length} lines in stock. The lot number and HPLC purity of the certificate issued against each one are printed on the card. Where testing is still outstanding, the card omits the figure rather than claiming one.</p></div></div><div style={{ background: "var(--surface-tint)", padding: "clamp(19px,2.5vw,36px) 24px 0", position: "sticky", top: "104px", zIndex: 20 }}><div style={{ maxWidth: "1240px", margin: "0 auto", display: "flex", flexWrap: "wrap", alignItems: "center", gap: "12px 20px", paddingBottom: "20px", borderBottom: "1px solid var(--border-light)" }}><div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>{[{ handle: "", name: "All" }, ...CATEGORIES].map((c) => (
<Link key={c.name} className="hpl-chip" aria-current={(category || "") === c.handle ? "page" : undefined} style={CHIP_STYLE} href={c.handle ? ROUTES.category(c.handle) : ROUTES.products}>{c.name}</Link>))}</div><div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: "14px" }}><span aria-live="polite" style={{ fontFamily: "var(--font-mono)", fontSize: "var(--text-micro)", color: "var(--text-secondary)" }}>{list.length} compounds</span><SortSelect sort={sort} category={category ?? null} /></div></div></div><div style={{ background: "var(--surface-tint)", padding: "clamp(17px,2.2vw,32px) 24px clamp(46px,6.1vw,88px)", minHeight: "40vh" }}><h2 className="hpl-sr-only">Compounds</h2><div data-m="cols3" style={{ maxWidth: "1240px", margin: "0 auto", display: "grid", gridTemplateColumns: "repeat(3,minmax(0,1fr))", gap: "24px" }}>{list.map((p) => (<div key={p.slug} style={{ height: "100%" }}><ProductCard product={p} /></div>))}</div><div style={{ maxWidth: "1240px", margin: "44px auto 0", borderTop: "1px solid var(--border-light)", paddingTop: "22px" }}><p style={{ fontSize: "var(--text-micro)", lineHeight: 1.6, color: "var(--text-muted)", margin: "0", maxWidth: "86ch" }}>Every purity figure printed here comes from a certificate you can look up by lot number. All products are sold strictly for in-vitro laboratory research use only — not medicines, not dietary supplements, not for human or veterinary use.</p></div></div>
    </>
  )
}
