import "server-only"
import type { HttpTypes } from "@medusajs/types"
import { BANK, SHOP } from "@/lib/config"
import { money } from "@/lib/format"
import { sdk } from "@/lib/medusa"
import { authHeaders } from "@/lib/auth"

export const orderRef = (o: { display_id?: number | null }) => `HPL-${o.display_id}`

export async function getOrder(id: string): Promise<HttpTypes.StoreOrder | null> {
  try {
    const { order } = await sdk.store.order.retrieve(
      id,
      { fields: "id,display_id,email,status,payment_status,fulfillment_status,created_at,total,tax_total,shipping_total,item_total,discount_total,original_item_total,currency_code,*items,+items.original_total,*shipping_address,*shipping_methods,*payment_collections.payment_sessions,*fulfillments" },
      await authHeaders()
    )
    return order
  } catch {
    return null
  }
}

export const isBankTransfer = (o: HttpTypes.StoreOrder) =>
  (o.payment_collections || []).some((pc: any) => (pc.payment_sessions || []).some((s: any) => s.provider_id === "pp_system_default"))

/** Human status line for an order. */
export function orderStatus(o: HttpTypes.StoreOrder) {
  const fs = (o as any).fulfillment_status as string | undefined
  const ps = (o as any).payment_status as string | undefined
  if (o.status === "canceled") return "Cancelled"
  if (fs === "delivered") return "Delivered"
  if (fs === "shipped" || fs === "partially_shipped") return "Dispatched"
  if (ps === "captured") return "Paid — preparing for dispatch"
  return isBankTransfer(o) ? "Awaiting bank transfer" : "Payment received — preparing for dispatch"
}

/** Order details block — uses the live stylesheet's .hpl-order-details / woocommerce-* table styles. */
export function OrderDetails({ order: o }: { order: HttpTypes.StoreOrder }) {
  const a: any = o.shipping_address || {}
  const bank = isBankTransfer(o) && (o as any).payment_status !== "captured"
  return (
    <div className="hpl-order-details">
      {bank && (
        <section className="woocommerce-bacs-bank-details" style={{ marginBottom: 32 }}>
          <h2>Pay by bank transfer</h2>
          <p style={{ margin: "0 0 12px" }}>Please transfer the total below quoting your order reference. We dispatch the next working day after the funds clear in our account.</p>
          <table className="woocommerce-table woocommerce-table--order-details">
            <tbody>
              <tr><th>Amount</th><td style={{ fontFamily: "var(--font-mono)" }}>{money(o.total)}</td></tr>
              <tr><th>Reference</th><td style={{ fontFamily: "var(--font-mono)" }}>{orderRef(o)}</td></tr>
              <tr><th>Account name</th><td className="wc-bacs-bank-details-account-name">{BANK.accountName || SHOP.company}</td></tr>
              <tr><th>IBAN</th><td style={{ fontFamily: "var(--font-mono)" }}>{BANK.iban || `Sent by email from ${SHOP.email}`}</td></tr>
              {BANK.bic ? <tr><th>BIC</th><td style={{ fontFamily: "var(--font-mono)" }}>{BANK.bic}</td></tr> : null}
            </tbody>
          </table>
        </section>
      )}
      <section className="woocommerce-order-details">
        <h2>Order details</h2>
        <table className="woocommerce-table woocommerce-table--order-details">
          <thead><tr><th>PRODUCT</th><th style={{ textAlign: "right" }}>TOTAL</th></tr></thead>
          <tbody>
            {(o.items || []).map((i) => (
              <tr key={i.id}>
                <td>{i.product_title}{i.variant_title && i.variant_title !== "Standard" ? ` · ${i.variant_title}` : ""} <strong>× {i.quantity}</strong></td>
                <td style={{ textAlign: "right", fontFamily: "var(--font-mono)" }}>{money((i as any).original_total ?? i.total)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            {o.discount_total ? <tr><th>Discount</th><td style={{ textAlign: "right", fontFamily: "var(--font-mono)" }}>−{money(o.discount_total)}</td></tr> : null}
            <tr><th>Delivery</th><td style={{ textAlign: "right", fontFamily: "var(--font-mono)" }}>{o.shipping_total ? money(o.shipping_total) : "Free"}</td></tr>
            <tr><th>Includes VAT</th><td style={{ textAlign: "right", fontFamily: "var(--font-mono)" }}>{money(o.tax_total)}</td></tr>
            <tr><th>Total</th><td style={{ textAlign: "right", fontFamily: "var(--font-mono)" }}><strong>{money(o.total)}</strong></td></tr>
          </tfoot>
        </table>
      </section>
      <section className="woocommerce-customer-details">
        <div className="woocommerce-columns woocommerce-columns--addresses" data-m="cols2" style={{ display: "grid", gridTemplateColumns: "repeat(2,minmax(0,1fr))", gap: 24 }}>
          <div className="woocommerce-column">
            <h2>Delivery address</h2>
            <address style={{ fontStyle: "normal" }}>
              {[a.first_name, a.last_name].filter(Boolean).join(" ")}<br />
              {a.company ? <>{a.company}<br /></> : null}
              {a.address_1}<br />
              {a.address_2 ? <>{a.address_2}<br /></> : null}
              {[a.city, a.province].filter(Boolean).join(", ")}<br />
              {a.postal_code} {(a.country_code || "").toUpperCase()}
            </address>
          </div>
          <div className="woocommerce-column">
            <h2>Contact</h2>
            <address style={{ fontStyle: "normal" }}>{o.email}{a.phone ? <><br />{a.phone}</> : null}</address>
          </div>
        </div>
      </section>
    </div>
  )
}
