import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { BANK, SHOP } from "@/lib/config"
import { sdk } from "@/lib/medusa"
import { money } from "@/lib/format"

export const metadata: Metadata = { title: "Order confirmed", robots: { index: false } }
export const dynamic = "force-dynamic"

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const order = await sdk.store.order
    .retrieve(id, { fields: "id,display_id,email,total,tax_total,shipping_total,item_total,currency_code,*items,*shipping_address,*payment_collections.payment_sessions" })
    .then((r) => r.order)
    .catch(() => null)
  if (!order) notFound()
  const providers = (order.payment_collections || []).flatMap((pc: any) => (pc.payment_sessions || []).map((s: any) => s.provider_id))
  const bankTransfer = providers.includes("pp_system_default")
  const ref = `HPL-${order.display_id}`

  return (
    <div className="container" style={{ maxWidth: 760 }}>
      <div className="page-head">
        <p className="eyebrow">Order {ref}</p>
        <h1 className="display" style={{ fontSize: "clamp(32px, 4vw, 40px)" }}>Thank you — your order is in.</h1>
        <p className="lead">A confirmation has been sent to <strong>{order.email}</strong>. We email a tracking number when the parcel is collected.</p>
      </div>

      {bankTransfer && (
        <div className="cert" style={{ boxShadow: "none", marginBottom: 32 }}>
          <p className="eyebrow">Pay by bank transfer</p>
          <p className="small secondary" style={{ margin: "8px 0 16px" }}>
            Please transfer the total below and quote your order reference. We dispatch the next working day after the funds clear.
          </p>
          <dl style={{ margin: 0 }}>
            <div className="cert-row"><dt>Amount</dt><dd>{money(order.total)}</dd></div>
            <div className="cert-row"><dt>Reference</dt><dd>{ref}</dd></div>
            <div className="cert-row"><dt>Account name</dt><dd>{BANK.accountName || SHOP.company}</dd></div>
            <div className="cert-row"><dt>IBAN</dt><dd>{BANK.iban || `Sent by email from ${SHOP.email}`}</dd></div>
            {BANK.bic && <div className="cert-row"><dt>BIC</dt><dd>{BANK.bic}</dd></div>}
          </dl>
        </div>
      )}

      <div className="card">
        {order.items?.map((i) => (
          <div key={i.id} className="spread small" style={{ padding: "8px 0", alignItems: "center" }}>
            <span>{i.product_title}{i.variant_title && i.variant_title !== "Standard" ? ` · ${i.variant_title}` : ""} × {i.quantity}</span>
            <span className="mono">{money(i.total)}</span>
          </div>
        ))}
        <div className="totals" style={{ marginTop: 12, paddingTop: 12, borderTop: "1px solid var(--border-light)" }}>
          <div><span>Delivery</span><span className="mono">{order.shipping_total ? money(order.shipping_total) : "Free"}</span></div>
          <div className="secondary"><span>Includes VAT</span><span className="mono">{money(order.tax_total)}</span></div>
          <div className="grand"><span>Total</span><span className="mono">{money(order.total)}</span></div>
        </div>
      </div>
      <p className="small secondary" style={{ marginTop: 24 }}>
        Questions about this order? Email <a href={`mailto:${SHOP.email}`} style={{ color: "var(--brand)" }}>{SHOP.email}</a> quoting {ref}.
      </p>
      <p style={{ marginTop: 24 }}><Link href="/products" className="btn btn-outline">Continue browsing</Link></p>
    </div>
  )
}
