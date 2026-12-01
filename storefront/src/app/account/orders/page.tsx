import type { Metadata } from "next"
import { ROUTES } from "@/lib/routes"
import AccountChrome from "../AccountChrome"
import { listOrders, requireCustomer } from "../data"
import OrdersTable from "../OrdersTable"

export const metadata: Metadata = { title: "Orders", robots: { index: false, follow: false } }
export const dynamic = "force-dynamic"

export default async function OrdersPage() {
  await requireCustomer(ROUTES.accountOrders)
  return (
    <AccountChrome active={ROUTES.accountOrders} title="Orders.">
      <OrdersTable orders={await listOrders(100)} />
    </AccountChrome>
  )
}
