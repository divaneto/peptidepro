import type { Metadata } from "next"
import Link from "next/link"
import { redirect } from "next/navigation"
import { paymentProviders } from "@/lib/actions"
import { getCart, getRegion } from "@/lib/data"
import Checkout from "./Checkout"
import Summary from "./Summary"

export const metadata: Metadata = { title: "Checkout", robots: { index: false } }
export const dynamic = "force-dynamic"

export default async function CheckoutPage() {
  const cart = await getCart()
  if (!cart?.items?.length) redirect("/cart")
  const [region, providers] = await Promise.all([getRegion(), paymentProviders()])
  const countries = (region.countries || [])
    .map((c) => ({ code: c.iso_2!, name: c.display_name || c.name || c.iso_2! }))
    .sort((a, b) => (a.code === "ie" ? -1 : b.code === "ie" ? 1 : a.name.localeCompare(b.name)))
  const a = cart.shipping_address

  return (
    <div className="container">
      <div className="page-head">
        <p className="eyebrow"><Link href="/cart">← Basket</Link></p>
        <h1 className="display" style={{ fontSize: "clamp(32px, 4vw, 40px)" }}>Checkout.</h1>
      </div>
      <Checkout
        countries={countries}
        providers={providers}
        stripeKey={process.env.STRIPE_PUBLISHABLE_KEY || ""}
        initial={{
          email: cart.email || "", first_name: a?.first_name || "", last_name: a?.last_name || "", company: a?.company || "",
          address_1: a?.address_1 || "", address_2: a?.address_2 || "", city: a?.city || "", province: a?.province || "",
          postal_code: a?.postal_code || "", country_code: a?.country_code || "ie", phone: a?.phone || "",
        }}
        summary={<Summary lines={cart.items.map((i) => ({ id: i.id, title: i.product_title || i.title, variant: i.variant_title || "", quantity: i.quantity, total: i.total ?? 0 }))} />}
      />
    </div>
  )
}
