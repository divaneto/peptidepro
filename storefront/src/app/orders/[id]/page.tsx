import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { getOrder, OrderDetails, orderRef, orderStatus } from "@/components/live/OrderDetails"
import { PageShell } from "@/components/live/shop"
import { shortDate } from "@/lib/format"

export const metadata: Metadata = { title: "Order status", robots: { index: false } }
export const dynamic = "force-dynamic"

/** Order status page (linked from the confirmation email). */
export default async function OrderStatusPage({ params }: { params: Promise<{ id: string }> }) {
  const order = await getOrder((await params).id)
  if (!order) notFound()
  return (
    <PageShell eyebrow={`ORDER ${orderRef(order)} · ${shortDate(order.created_at as string)}`} title={orderStatus(order)} width={860}>
      <div style={{ marginTop: 36 }}><OrderDetails order={order} /></div>
    </PageShell>
  )
}
