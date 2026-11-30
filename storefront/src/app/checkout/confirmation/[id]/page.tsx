import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { getOrder, isBankTransfer, OrderDetails, orderRef } from "@/components/live/OrderDetails"
import { BTN_OUTLINE, PageShell } from "@/components/live/shop"
import { SHOP } from "@/lib/config"
import { ROUTES } from "@/lib/routes"

export const metadata: Metadata = { title: "Order received", robots: { index: false } }
export const dynamic = "force-dynamic"

export default async function ConfirmationPage({ params }: { params: Promise<{ id: string }> }) {
  const order = await getOrder((await params).id)
  if (!order) notFound()
  return (
    <PageShell
      eyebrow={`ORDER ${orderRef(order)}`}
      title="Thank you. Your order is in."
      intro={isBankTransfer(order) ? `We have emailed ${order.email} with your order details and our bank details. Your order is dispatched once the transfer clears.` : `A confirmation has been sent to ${order.email}. We email a tracking number when the parcel is collected.`}
      width={860}
    >
      <div style={{ marginTop: 36 }}><OrderDetails order={order} /></div>
      <p style={{ fontSize: "var(--text-small)", color: "var(--text-secondary)", margin: "0 0 20px" }}>
        Questions about this order? Email <a href={`mailto:${SHOP.email}`} style={{ color: "var(--brand)" }}>{SHOP.email}</a> quoting {orderRef(order)}. You can check its status any time at{" "}
        <Link href={ROUTES.orderStatus(order.id)} style={{ color: "var(--brand)" }}>this link</Link>.
      </p>
      <Link className="hpl-btn-outline" style={BTN_OUTLINE} href={ROUTES.products}>Continue browsing</Link>
    </PageShell>
  )
}
