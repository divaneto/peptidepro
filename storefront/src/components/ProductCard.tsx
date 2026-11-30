import Link from "next/link"
import type { Certificate, Product } from "@/lib/data"
import { inStock, variantLot } from "@/lib/data"
import { money, normaliseLot } from "@/lib/format"
import Vial from "./Vial"

export default function ProductCard({ product, certs }: { product: Product; certs: Map<string, Certificate> }) {
  const variants = product.variants || []
  const available = variants.filter(inStock)
  const shown = available[0] || variants[0]
  const prices = variants.map((v) => v.calculated_price?.calculated_amount ?? 0).filter(Boolean)
  const from = Math.min(...(available.length ? available : variants).map((v) => v.calculated_price?.calculated_amount ?? Infinity))
  const lot = shown ? variantLot(shown) : null
  const cert = lot ? certs.get(normaliseLot(lot)) : undefined
  const purity = cert?.status === "released" ? cert.purity : null
  const strength = shown && shown.title !== "Standard" ? shown.title : null

  return (
    <article className="card product-card">
      <Link href={`/products/${product.handle}`} className="vial-frame" aria-hidden="true" tabIndex={-1}>
        {product.thumbnail ? <img src={product.thumbnail} alt="" /> : <Vial name={product.title!} strength={strength} purity={purity} />}
      </Link>
      <div className={`stock${available.length ? "" : " out"}`}>{available.length ? "In stock" : "Out of stock"}</div>
      <div>
        <h3 className="title"><Link href={`/products/${product.handle}`}>{product.title}</Link></h3>
        {product.subtitle && <p className="small secondary">{product.subtitle}</p>}
      </div>
      <div className="meta">
        {purity && <><span className="success">{purity}%</span><span className="muted">·</span></>}
        <span>{prices.length > 1 && new Set(prices).size > 1 ? `from ${money(from)}` : money(from)}</span>
      </div>
      {lot && <div className="lot">LOT {lot}</div>}
      <Link href={`/products/${product.handle}`} className="btn btn-outline btn-block">View compound</Link>
    </article>
  )
}
