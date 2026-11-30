import type { HttpTypes } from "@medusajs/types"
import Link from "next/link"
import { orderRef, orderStatus } from "@/components/live/OrderDetails"
import { money, shortDate } from "@/lib/format"
import { ROUTES } from "@/lib/routes"

export default function OrdersTable({ orders }: { orders: HttpTypes.StoreOrder[] }) {
  if (!orders.length) {
    return (
      <div className="woocommerce-info">
        No orders yet. <Link href={ROUTES.products} style={{ color: "var(--brand)" }}>Browse compounds</Link>
      </div>
    )
  }
  return (
    <div className="hpl-order-details" data-m="scroll">
      <table className="woocommerce-table woocommerce-table--order-details">
        <thead><tr><th>ORDER</th><th>DATE</th><th>STATUS</th><th style={{ textAlign: "right" }}>TOTAL</th></tr></thead>
        <tbody>
          {orders.map((o) => (
            <tr key={o.id}>
              <td><Link href={ROUTES.orderStatus(o.id)} style={{ color: "var(--brand)", fontFamily: "var(--font-mono)" }}>{orderRef(o)}</Link></td>
              <td>{shortDate(o.created_at as string)}</td>
              <td>{orderStatus(o)}</td>
              <td style={{ textAlign: "right", fontFamily: "var(--font-mono)" }}>{money(o.total)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
