import type { Metadata } from "next"
import Link from "next/link"
import { ROUTES } from "@/lib/routes"
import AccountChrome from "./AccountChrome"
import { listOrders, requireCustomer } from "./data"
import OrdersTable from "./OrdersTable"

export const metadata: Metadata = { title: "Your account", robots: { index: false, follow: false } }
export const dynamic = "force-dynamic"

export default async function AccountPage() {
  const customer = await requireCustomer(ROUTES.account)
  const orders = await listOrders(5)
  return (
    <AccountChrome active={ROUTES.account} title={`Hello, ${customer.first_name || "researcher"}.`} intro="Your recent orders, saved address and account details.">
      <h2 style={{ fontSize: "var(--text-card-title)", fontWeight: "var(--weight-medium)", margin: "0 0 12px" }}>Recent orders</h2>
      <OrdersTable orders={orders} />
      {orders.length >= 5 && <p style={{ marginTop: 12 }}><Link href={ROUTES.accountOrders} style={{ color: "var(--brand)", fontSize: "var(--text-small)" }}>All orders →</Link></p>}
    </AccountChrome>
  )
}
