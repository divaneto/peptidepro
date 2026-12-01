import type { Metadata } from "next"
import { getRegion } from "@/lib/data"
import { ROUTES } from "@/lib/routes"
import AccountChrome from "../AccountChrome"
import { requireCustomer } from "../data"
import { AddressForm } from "../ProfileForms"

export const metadata: Metadata = { title: "Addresses", robots: { index: false, follow: false } }
export const dynamic = "force-dynamic"

export default async function AddressesPage() {
  const c = await requireCustomer(ROUTES.accountAddresses)
  const region = await getRegion()
  const countries = (region.countries || [])
    .map((x) => ({ code: x.iso_2!, name: x.display_name || x.name || x.iso_2! }))
    .sort((a, b) => (a.code === "ie" ? -1 : b.code === "ie" ? 1 : a.name.localeCompare(b.name)))
  const a: any = c.addresses?.[0] || { first_name: c.first_name, last_name: c.last_name, country_code: "ie" }
  return (
    <AccountChrome active={ROUTES.accountAddresses} title="Addresses." intro="Your delivery address is filled in for you at checkout.">
      <AddressForm v={Object.fromEntries(Object.entries(a).map(([k, v]) => [k, v == null ? "" : String(v)]))} countries={countries} />
    </AccountChrome>
  )
}
