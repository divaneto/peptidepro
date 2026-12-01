import type { MetadataRoute } from "next"
import { SHOP } from "@/lib/config"
import { ARTICLES, LEGAL } from "@/lib/content"
import { listProducts } from "@/lib/data"

export const dynamic = "force-dynamic"

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await listProducts().catch(() => [])
  const u = (p: string) => ({ url: `${SHOP.siteUrl}${p}` })
  return [
    u("/"), u("/products"), u("/coa-library"), u("/learn"), u("/help"), u("/contact"),
    ...products.map((p) => u(`/products/${p.handle}`)),
    ...ARTICLES.map((a) => u(`/learn/${a.slug}`)),
    ...Object.keys(LEGAL).map((s) => u(`/legal/${s}`)),
  ]
}
