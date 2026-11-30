import type { Metadata } from "next"
import Link from "next/link"
import { getCart } from "@/lib/data"
import { money } from "@/lib/format"
import CartLines from "./CartLines"

export const metadata: Metadata = { title: "Basket" }
export const dynamic = "force-dynamic"

export default async function CartPage() {
  const cart = await getCart()
  const items = cart?.items || []
  return (
    <div className="container">
      <div className="page-head">
        <p className="eyebrow">Basket</p>
        <h1 className="display" style={{ fontSize: "clamp(32px, 4vw, 40px)" }}>Your basket.</h1>
      </div>
      {items.length === 0 ? (
        <div className="stack">
          <p className="secondary">Your basket is empty.</p>
          <div><Link className="btn btn-primary" href="/products">Shop compounds →</Link></div>
        </div>
      ) : (
        <div className="checkout">
          <CartLines
            lines={items.map((i) => ({
              id: i.id, title: i.product_title || i.title, variant: i.variant_title || "", quantity: i.quantity,
              unit: i.unit_price, total: i.total ?? i.unit_price * i.quantity, handle: i.product_handle || "",
            }))}
          />
          <aside className="card summary">
            <div className="totals">
              <div><span>Subtotal</span><span className="mono">{money(cart!.item_total)}</span></div>
              <div className="secondary"><span>Delivery</span><span>Calculated at checkout</span></div>
              <div className="grand"><span>Total <span className="caption secondary">incl. VAT</span></span><span className="mono">{money(cart!.item_total)}</span></div>
            </div>
            <Link className="btn btn-primary btn-block btn-lg" style={{ marginTop: 20 }} href="/checkout">Checkout →</Link>
            <p className="caption secondary" style={{ marginTop: 12 }}>Tracked delivery within Ireland is free on orders over €150.</p>
          </aside>
        </div>
      )}
    </div>
  )
}
