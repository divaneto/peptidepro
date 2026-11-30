import "server-only"
import type { HttpTypes } from "@medusajs/types"
import { cookies } from "next/headers"
import { sdk } from "./medusa"
import { normaliseLot } from "./format"

export type Certificate = {
  id: string
  lot_number: string
  lot_key: string
  product_title: string
  product_handle: string | null
  purity: string | null
  method: string
  lab: string
  identity?: string
  specification?: string
  issued_at: string | null
  document_url: string | null
  status: "pending" | "released" | "withdrawn"
}

export type Product = HttpTypes.StoreProduct

const PRODUCT_FIELDS =
  "id,title,subtitle,handle,description,thumbnail,metadata,*categories,*options,*options.values,*variants,*variants.options,*variants.calculated_price,+variants.inventory_quantity,+variants.metadata,+variants.manage_inventory,+variants.allow_backorder,+variants.variant_rank,+variants.sku"

let regionCache: { region: HttpTypes.StoreRegion; at: number } | null = null

/** The single Ireland & EU region (cached for 5 minutes). */
export async function getRegion(): Promise<HttpTypes.StoreRegion> {
  if (regionCache && Date.now() - regionCache.at < 300_000) return regionCache.region
  const { regions } = await sdk.store.region.list({ fields: "id,name,currency_code,*countries" })
  const region = regions.find((r) => r.countries?.some((c) => c.iso_2 === "ie")) || regions[0]
  if (!region) throw new Error("No region configured in Medusa — run the backend seed script.")
  regionCache = { region, at: Date.now() }
  return region
}

export async function listProducts(opts: { category?: string; q?: string } = {}): Promise<Product[]> {
  const region = await getRegion()
  let category_id: string[] | undefined
  if (opts.category) {
    const { product_categories } = await sdk.store.category.list({ handle: opts.category, fields: "id" })
    if (!product_categories.length) return []
    category_id = product_categories.map((c) => c.id)
  }
  const { products } = await sdk.store.product.list({
    region_id: region.id,
    fields: PRODUCT_FIELDS,
    limit: 200,
    ...(category_id ? { category_id } : {}),
    ...(opts.q ? { q: opts.q } : {}),
  })
  return products
}

export async function getProduct(handle: string): Promise<Product | null> {
  const region = await getRegion()
  const { products } = await sdk.store.product.list({ region_id: region.id, handle, fields: PRODUCT_FIELDS, limit: 1 })
  return products[0] || null
}

/** Number of products per category handle. */
export function categoryCounts(products: Product[]): Record<string, number> {
  const counts: Record<string, number> = {}
  for (const p of products) for (const c of p.categories || []) if (c.handle) counts[c.handle] = (counts[c.handle] || 0) + 1
  return counts
}

export async function listCertificates(limit = 200): Promise<Certificate[]> {
  try {
    const { certificates } = await sdk.client.fetch<{ certificates: Certificate[] }>("/store/coa", { query: { limit, include_pending: "1" } })
    return certificates
  } catch {
    return []
  }
}

export async function findCertificate(lot: string): Promise<Certificate | null> {
  if (!normaliseLot(lot)) return null
  try {
    const { certificate } = await sdk.client.fetch<{ certificate: Certificate }>(`/store/coa/${encodeURIComponent(lot)}`)
    return certificate
  } catch {
    return null
  }
}

/** Map lot_key → certificate, for quick lookups on product cards. */
export const byLot = (certs: Certificate[]) => new Map(certs.map((c) => [c.lot_key, c]))

/** The variant lot printed on the vial, if any. */
export const variantLot = (v: HttpTypes.StoreProductVariant) =>
  (v.metadata && typeof v.metadata.lot_number === "string" ? v.metadata.lot_number : null) as string | null

export const inStock = (v: HttpTypes.StoreProductVariant) =>
  !v.manage_inventory || v.allow_backorder || (v.inventory_quantity ?? 0) > 0

// ── Cart ──────────────────────────────────────────────────────────────────
export const CART_COOKIE = "_hpl_cart_id"

// "+" adds to Medusa's default cart fields, which include all the totals.
const CART_FIELDS =
  "+metadata,+original_item_total,+items.original_total,+items.total,+items.subtotal,*items.variant,+items.variant.inventory_quantity,+items.variant.metadata,+items.variant.manage_inventory,*items.product,*payment_collection.payment_sessions,*promotions"

export async function getCart(): Promise<HttpTypes.StoreCart | null> {
  const id = (await cookies()).get(CART_COOKIE)?.value
  if (!id) return null
  try {
    const { cart } = await sdk.store.cart.retrieve(id, { fields: CART_FIELDS })
    return cart.completed_at ? null : cart
  } catch {
    return null
  }
}

export async function cartCount(): Promise<number> {
  const cart = await getCart()
  return cart?.items?.reduce((n, i) => n + i.quantity, 0) ?? 0
}
