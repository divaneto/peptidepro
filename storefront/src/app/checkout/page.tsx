import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { PageShell, TwoCol } from "@/components/live/shop"
import { paymentProviders } from "@/lib/actions/checkout"
import { getCustomer } from "@/lib/auth"
import { getCart, getRegion } from "@/lib/data"
import { ROUTES } from "@/lib/routes"
import Checkout from "./Checkout"
import Summary from "./Summary"

export const metadata: Metadata = { title: "Checkout", robots: { index: false } }
export const dynamic = "force-dynamic"

/** Checkout — built with the live site's checkout styles. An empty basket redirects to /cart, as on the live site. */
export default async function CheckoutPage() {
  const cart = await getCart()
  if (!cart?.items?.length) redirect(ROUTES.cart)
  const [region, providers, customer] = await Promise.all([getRegion(), paymentProviders(), getCustomer()])
  const countries = (region.countries || [])
    .map((c) => ({ code: c.iso_2!, name: c.display_name || c.name || c.iso_2! }))
    .sort((a, b) => (a.code === "ie" ? -1 : b.code === "ie" ? 1 : a.name.localeCompare(b.name)))
  const a = cart.shipping_address || customer?.addresses?.[0]
  return (
    <PageShell eyebrow="CHECKOUT" title="Checkout." intro="Guest checkout. Delivery is shown in full before you pay.">
      <TwoCol
        main={
          <Checkout
            countries={countries}
            providers={providers}
            stripeKey={process.env.STRIPE_PUBLISHABLE_KEY || ""}
            appliedCodes={(cart.promotions || []).map((p) => p.code!).filter(Boolean)}
            initial={{
              email: cart.email || customer?.email || "",
              first_name: a?.first_name || customer?.first_name || "",
              last_name: a?.last_name || customer?.last_name || "",
              company: a?.company || "",
              address_1: a?.address_1 || "",
              address_2: a?.address_2 || "",
              city: a?.city || "",
              province: a?.province || "",
              postal_code: a?.postal_code || "",
              country_code: a?.country_code || "ie",
              phone: a?.phone || "",
            }}
          />
        }
        aside={<Summary />}
      />
    </PageShell>
  )
}
