import { getCart } from "@/lib/data"
import { money } from "@/lib/format"

export default async function CartTotals() {
  const cart = await getCart()
  if (!cart) return null
  const hasShipping = (cart.shipping_methods || []).length > 0
  return (
    <div className="totals" style={{ marginTop: 12, paddingTop: 12, borderTop: "1px solid var(--border-light)" }}>
      <div><span>Subtotal</span><span className="mono">{money(cart.item_total)}</span></div>
      <div><span>Delivery</span><span className="mono">{hasShipping ? (cart.shipping_total === 0 ? "Free" : money(cart.shipping_total)) : "—"}</span></div>
      <div className="secondary"><span>Includes VAT</span><span className="mono">{money(cart.tax_total)}</span></div>
      <div className="grand"><span>Total</span><span className="mono">{money(cart.total)}</span></div>
    </div>
  )
}
