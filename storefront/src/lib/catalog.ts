import "server-only"
import { cache } from "react"
import type { HttpTypes } from "@medusajs/types"
import { ARTICLES } from "./content"
import { byLot, inStock, listCertificates, listProducts, variantLot, type Certificate } from "./data"
import { normaliseLot } from "./format"
import { ROUTES } from "./routes"
import type { NavArticle, NavProduct } from "@/components/live/nav-helpers"

const eur = new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR" })
export const euro = (n: number) => eur.format(n)

export type KV = { k: string; v: string }

export type VariantView = {
  id: string
  label: string
  price: number
  priceText: string
  inStock: boolean
  stock: number | null
  sku: string | null
  lot: string | null
  isDefault: boolean
}

/** One product as the live site's templates need it. */
export type ProductView = {
  id: string
  slug: string
  href: string
  name: string
  klass: string | null
  category: string | null
  categoryHandle: string | null
  rank: number
  lead: string | null
  descriptionHtml: string | null
  spec: KV[]
  research: { text: string; url: string | null }[]
  terms: KV[]
  imageUrl: string | null
  variants: VariantView[]
  /** Variant shown by default (live: the one flagged default, else first in stock). */
  primary: VariantView
  inStock: boolean
  lot: string | null
  cert: Certificate | null
  /** "99%" or "" when no released certificate. */
  purity: string
}

const meta = (p: HttpTypes.StoreProduct) => (p.metadata || {}) as Record<string, any>

export function toView(p: HttpTypes.StoreProduct, lots: Map<string, Certificate>): ProductView {
  const m = meta(p)
  const variants: VariantView[] = [...(p.variants || [])]
    .sort((a: any, b: any) => (a.variant_rank ?? 0) - (b.variant_rank ?? 0))
    .map((v: any) => {
      const price = v.calculated_price?.calculated_amount ?? 0
      return {
        id: v.id,
        label: v.title || "",
        price,
        priceText: euro(price),
        inStock: inStock(v) && price > 0,
        stock: v.manage_inventory ? (v.inventory_quantity ?? 0) : null,
        sku: v.sku ?? null,
        lot: variantLot(v),
        isDefault: !!v.metadata?.is_default,
      }
    })
  const primary = variants.find((v) => v.isDefault) || variants.find((v) => v.inStock) || variants[0]
  const lot = primary?.lot ?? null
  const cert = lot ? lots.get(normaliseLot(lot)) ?? null : null
  const cat = p.categories?.[0]
  return {
    id: p.id,
    slug: p.handle!,
    href: ROUTES.product(p.handle!),
    name: p.title!,
    klass: p.subtitle || null,
    category: cat?.name ?? null,
    categoryHandle: cat?.handle ?? null,
    rank: typeof m.rank === "number" ? m.rank : 999,
    lead: m.lead ?? null,
    descriptionHtml: p.description || null,
    spec: Array.isArray(m.spec) ? m.spec : [],
    research: Array.isArray(m.research) ? m.research : [],
    terms: Array.isArray(m.terms) ? m.terms : [],
    imageUrl: p.thumbnail || null,
    variants,
    primary,
    inStock: !!primary?.inStock,
    lot,
    cert: cert && cert.status !== "pending" ? cert : null,
    // Cards show the lot's lab purity even before its certificate is published (live behaviour).
    purity: cert && cert.status !== "withdrawn" && cert.purity ? `${cert.purity}%` : "",
  }
}

/** All products in the live site's catalogue order (cached per request). */
export const getCatalog = cache(async (opts: { category?: string; q?: string } = {}) => {
  const [products, certs] = await Promise.all([listProducts(opts), listCertificates()])
  const lots = byLot(certs)
  return products.map((p) => toView(p, lots)).sort((a, b) => a.rank - b.rank)
})

export const getCertificates = cache(listCertificates)

/** Header data: product mega-menu / drawer list and featured Learn articles. */
export async function getNavData() {
  const [all, certs] = await Promise.all([getCatalog().catch(() => []), getCertificates().catch(() => [])])
  const products: NavProduct[] = all
    .filter((p) => p.inStock)
    .map((p) => ({ href: p.href, name: p.name, sku: p.lot || "AWAITING LAB", klass: p.klass || "", purity: p.purity, imageUrl: p.imageUrl }))
  const articles: NavArticle[] = ARTICLES.slice(0, 3).map((a) => ({ href: ROUTES.guide(a.slug), title: a.title, read: `${a.minutes} MIN` }))
  const navKey = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "").replace(/o/g, "0").replace(/[il]/g, "1").replace(/s/g, "5").replace(/b/g, "8")
  const lotKeys = [...new Set([...certs.map((c) => c.lot_number), ...all.flatMap((p) => p.variants.map((v) => v.lot))].filter(Boolean) as string[])].map(navKey)
  return { products, articles, lotKeys, productCount: all.length }
}
