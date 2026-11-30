import type { Metadata } from "next"
import Link from "next/link"
import ProductCard from "@/components/ProductCard"
import { CATEGORIES } from "@/lib/config"
import { byLot, inStock, listCertificates, listProducts, variantLot, type Certificate, type Product } from "@/lib/data"
import { normaliseLot } from "@/lib/format"

export const metadata: Metadata = { title: "Compounds in stock" }
export const dynamic = "force-dynamic"

const SORTS = {
  certified: "Certified first",
  name: "Name A–Z",
  "price-asc": "Price, low to high",
  "price-desc": "Price, high to low",
  purity: "Purity, high to low",
} as const

type Search = Promise<{ category?: string; sort?: keyof typeof SORTS; q?: string }>

const minPrice = (p: Product) => Math.min(...(p.variants || []).map((v) => v.calculated_price?.calculated_amount ?? Infinity))
const purityOf = (p: Product, lots: Map<string, Certificate>) => {
  const lot = (p.variants || []).map(variantLot).find(Boolean)
  const c = lot ? lots.get(normaliseLot(lot)) : undefined
  return c?.status === "released" && c.purity ? Number(c.purity) : -1
}

export default async function ProductsPage({ searchParams }: { searchParams: Search }) {
  const { category, sort = "certified", q } = await searchParams
  const [products, certs] = await Promise.all([listProducts({ category, q }), listCertificates()])
  const lots = byLot(certs)
  const available = (p: Product) => (p.variants || []).some(inStock)

  const sorted = [...products].sort((a, b) => {
    switch (sort) {
      case "name": return a.title!.localeCompare(b.title!)
      case "price-asc": return minPrice(a) - minPrice(b)
      case "price-desc": return minPrice(b) - minPrice(a)
      case "purity": return purityOf(b, lots) - purityOf(a, lots)
      default: // certified + in stock first, otherwise catalogue order
        return Number(available(b)) - Number(available(a)) || Number(purityOf(b, lots) > 0) - Number(purityOf(a, lots) > 0)
    }
  })
  const inStockCount = products.filter(available).length
  const href = (c?: string) => {
    const p = new URLSearchParams()
    if (c) p.set("category", c)
    if (sort !== "certified") p.set("sort", sort)
    if (q) p.set("q", q)
    const s = p.toString()
    return s ? `/products?${s}` : "/products"
  }

  return (
    <div className="container">
      <div className="page-head">
        <p className="eyebrow">Catalogue</p>
        <h1 className="display" style={{ fontSize: "clamp(32px, 4vw, 40px)" }}>Compounds in stock.</h1>
        <p className="lead">
          {inStockCount} lines in stock. The lot number and HPLC purity of the certificate issued against each one are printed
          on the card. Where testing is still outstanding, the card omits the figure rather than claiming one.
        </p>
      </div>
      <div className="toolbar">
        <div className="row">
          <Link href={href()} className={`chip${!category ? " active" : ""}`}>All</Link>
          {CATEGORIES.map((c) => (
            <Link key={c.handle} href={href(c.handle)} className={`chip${category === c.handle ? " active" : ""}`}>{c.name}</Link>
          ))}
        </div>
        <form className="row" action="/products" id="search">
          {category && <input type="hidden" name="category" value={category} />}
          <label className="sr-only" htmlFor="q">Search</label>
          <input className="input" id="q" name="q" placeholder="Search compounds" defaultValue={q} style={{ width: 200 }} />
          <span className="mono caption secondary">{products.length} compounds</span>
          <label className="small secondary" htmlFor="sort">Sort</label>
          <select className="input" id="sort" name="sort" defaultValue={sort} style={{ width: 190 }}>
            {Object.entries(SORTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
          <button className="btn btn-outline" type="submit">Apply</button>
        </form>
      </div>
      {sorted.length === 0 ? (
        <p className="secondary" style={{ padding: "48px 0" }}>No compounds match. <Link href="/products" className="link-arrow">Clear filters</Link></p>
      ) : (
        <div className="grid grid-3">{sorted.map((p) => <ProductCard key={p.id} product={p} certs={lots} />)}</div>
      )}
      <p className="small secondary" style={{ marginTop: 40, maxWidth: 760 }}>
        Every purity figure printed here comes from a certificate you can look up by lot number. All products are sold strictly
        for in-vitro laboratory research use only — not medicines, not dietary supplements, not for human or veterinary use.
      </p>
    </div>
  )
}
