import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { SHOP } from "@/lib/config"
import { byLot, getProduct, inStock, listCertificates, variantLot } from "@/lib/data"
import { normaliseLot } from "@/lib/format"
import ProductBuy, { type BuyVariant } from "./ProductBuy"

type Params = Promise<{ handle: string }>

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const product = await getProduct((await params).handle)
  return product ? { title: product.title!, description: product.description || undefined } : {}
}

export default async function ProductPage({ params }: { params: Params }) {
  const product = await getProduct((await params).handle)
  if (!product) notFound()
  const lots = byLot(await listCertificates())

  const variants: BuyVariant[] = (product.variants || []).map((v) => {
    const lot = variantLot(v)
    const c = lot ? lots.get(normaliseLot(lot)) : undefined
    return {
      id: v.id,
      title: v.title || "Standard",
      price: v.calculated_price?.calculated_amount ?? 0,
      available: inStock(v),
      lot,
      certificate: c && c.status !== "pending"
        ? { lot_number: c.lot_number, purity: c.purity, method: c.method, lab: c.lab, issued_at: c.issued_at, document_url: c.document_url, status: c.status }
        : null,
    }
  })

  return (
    <ProductBuy
      title={product.title!}
      subtitle={product.subtitle || ""}
      description={product.description || ""}
      optionTitle={product.options?.[0]?.title || "Size"}
      thumbnail={product.thumbnail || null}
      variants={variants}
      email={SHOP.email}
    />
  )
}
