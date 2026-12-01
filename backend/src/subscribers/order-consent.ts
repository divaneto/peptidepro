import type { SubscriberArgs, SubscriberConfig } from "@medusajs/framework"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"

const CONSENT_KEYS = ["research_use_confirmed", "age_confirmed", "consent_at"]

/** Copy the buyer's research-use declaration from the cart onto the order. */
export default async function copyConsentToOrder({ event: { data }, container }: SubscriberArgs<{ id: string }>) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const orders = container.resolve(Modules.ORDER)
  const { data: [order] } = await query.graph({
    entity: "order",
    fields: ["id", "metadata", "cart.metadata"],
    filters: { id: data.id },
  })
  const cartMeta = ((order as any)?.cart?.metadata || {}) as Record<string, unknown>
  const consent = Object.fromEntries(CONSENT_KEYS.filter((k) => k in cartMeta).map((k) => [k, cartMeta[k]]))
  if (!Object.keys(consent).length) return
  await orders.updateOrders(order.id, { metadata: { ...(order.metadata || {}), ...consent } })
}

export const config: SubscriberConfig = { event: "order.placed" }
