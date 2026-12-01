import type { SubscriberArgs, SubscriberConfig } from "@medusajs/framework"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { esc, layout, sendMail, SHOP } from "../lib/mailer"

const eur = (n: unknown) => new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR" }).format(Number(n || 0))

/** Email the customer (and the shop) when an order is placed. */
export default async function orderConfirmation({ event: { data }, container }: SubscriberArgs<{ id: string }>) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const logger = container.resolve("logger")
  const { data: [order] } = await query.graph({
    entity: "order",
    fields: ["id", "display_id", "email", "total", "shipping_total", "tax_total", "items.*", "shipping_address.*", "payment_collections.payment_sessions.provider_id"],
    filters: { id: data.id },
  })
  if (!order?.email) return
  const ref = `HPL-${order.display_id}`
  const bank = (order as any).payment_collections?.some((pc: any) => pc?.payment_sessions?.some((s: any) => s?.provider_id === "pp_system_default"))
  const rows = (order.items || []).map((i: any) =>
    `<tr><td style="padding:6px 0">${esc(i.product_title || i.title)}${i.variant_title ? ` · ${esc(i.variant_title)}` : ""} × ${i.quantity}</td><td style="text-align:right;font-family:monospace">${eur(i.total)}</td></tr>`).join("")
  const a: any = order.shipping_address || {}
  const html = layout(`Order ${ref} confirmed`, `
<p>Thank you — we have your order. We email a tracking number when the parcel is collected.</p>
${bank ? `<p style="background:#F4F2FB;border-radius:8px;padding:14px 18px"><strong>Bank transfer:</strong> please pay ${eur(order.total)} quoting <strong>${ref}</strong>${process.env.BANK_IBAN ? ` to IBAN <span style="font-family:monospace">${esc(process.env.BANK_IBAN)}</span>${process.env.BANK_BIC ? ` (BIC ${esc(process.env.BANK_BIC)})` : ""}, account name ${esc(process.env.BANK_ACCOUNT_NAME || "")}` : ""}. Orders are dispatched the next working day after funds clear.</p>` : ""}
<table style="width:100%;border-collapse:collapse;font-size:14px">${rows}
<tr><td style="padding-top:10px;border-top:1px solid #E4E0F0">Delivery</td><td style="text-align:right;padding-top:10px;border-top:1px solid #E4E0F0;font-family:monospace">${Number(order.shipping_total) ? eur(order.shipping_total) : "Free"}</td></tr>
<tr><td><strong>Total</strong> (incl. VAT ${eur(order.tax_total)})</td><td style="text-align:right;font-family:monospace"><strong>${eur(order.total)}</strong></td></tr></table>
<p style="font-size:13px;color:#5A5370">Delivering to: ${esc([a.first_name, a.last_name].filter(Boolean).join(" "))}, ${esc([a.address_1, a.address_2, a.city, a.postal_code, (a.country_code || "").toUpperCase()].filter(Boolean).join(", "))}</p>
<p><a href="${SHOP.url}/orders/${order.id}" style="color:#4B32A8">View your order</a></p>`)
  await sendMail({ to: order.email, subject: `Order ${ref} confirmed — HPL Peptides`, text: `Thank you — order ${ref} is confirmed. Total ${eur(order.total)}. View it at ${SHOP.url}/orders/${order.id}`, html }, logger)
  await sendMail({ to: SHOP.email, subject: `New order ${ref} — ${eur(order.total)}${bank ? " (bank transfer)" : ""}`, text: `${order.email} placed ${ref}.`, html }, logger)
}

export const config: SubscriberConfig = { event: "order.placed" }
