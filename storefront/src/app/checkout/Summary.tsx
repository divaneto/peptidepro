import { EYEBROW, PANEL, TotalsRow } from "@/components/live/shop"
import { getCart } from "@/lib/data"
import { money } from "@/lib/format"

/** Order summary (server-rendered; refreshed with router.refresh() as the checkout progresses). */
export default async function Summary() {
  const cart = await getCart()
  if (!cart) return null
  const hasShipping = (cart.shipping_methods || []).length > 0
  return (
    <div style={PANEL}>
      <div style={EYEBROW}>ORDER SUMMARY</div>
      <div style={{ marginTop: "12px" }}>
        {(cart.items || []).map((i) => (
          <div key={i.id} style={{ display: "flex", justifyContent: "space-between", gap: "12px", padding: "8px 0", fontSize: "var(--text-small)", borderBottom: "1px solid var(--border-light)" }}>
            <span>{i.product_title}{i.variant_title && i.variant_title !== "Standard" ? ` · ${i.variant_title}` : ""} × {i.quantity}</span>
            <span style={{ fontFamily: "var(--font-mono)" }}>{money((i as any).original_total ?? i.total)}</span>
          </div>
        ))}
      </div>
      <div style={{ marginTop: "10px" }}>
        <TotalsRow label="Subtotal" value={money((cart as any).original_item_total ?? cart.item_total)} />
        {cart.discount_total ? <TotalsRow label={`Discount${cart.promotions?.length ? ` (${cart.promotions.map((p) => p.code).join(", ")})` : ""}`} value={`−${money(cart.discount_total)}`} /> : null}
        <TotalsRow label="Delivery" value={hasShipping ? (cart.shipping_total === 0 ? "Free" : money(cart.shipping_total)) : "—"} />
        <TotalsRow label="Includes VAT" value={money(cart.tax_total)} muted />
        <TotalsRow label="Total" value={money(cart.total)} strong />
      </div>
    </div>
  )
}
