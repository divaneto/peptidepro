import "server-only"
import type { HttpTypes } from "@medusajs/types"
import { redirect } from "next/navigation"
import { authHeaders, getCustomer } from "@/lib/auth"
import { sdk } from "@/lib/medusa"
import { ROUTES } from "@/lib/routes"

/** The signed-in customer, or a redirect to the login page. */
export async function requireCustomer(next: string) {
  const customer = await getCustomer()
  if (!customer) redirect(`${ROUTES.login}?next=${encodeURIComponent(next)}`)
  return customer
}

export async function listOrders(limit = 50): Promise<HttpTypes.StoreOrder[]> {
  try {
    const { orders } = await sdk.store.order.list({ limit, order: "-created_at", fields: "id,display_id,created_at,total,status,payment_status,fulfillment_status,*items" } as any, await authHeaders())
    return orders
  } catch {
    return []
  }
}
