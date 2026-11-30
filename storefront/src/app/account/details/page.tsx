import type { Metadata } from "next"
import Link from "next/link"
import { ROUTES } from "@/lib/routes"
import AccountChrome from "../AccountChrome"
import { requireCustomer } from "../data"
import { DetailsForm } from "../ProfileForms"

export const metadata: Metadata = { title: "Account details", robots: { index: false, follow: false } }
export const dynamic = "force-dynamic"

export default async function DetailsPage() {
  const c = await requireCustomer(ROUTES.accountDetails)
  return (
    <AccountChrome active={ROUTES.accountDetails} title="Account details.">
      <DetailsForm v={{ first_name: c.first_name || "", last_name: c.last_name || "", email: c.email, phone: c.phone || "" }} />
      <p style={{ fontSize: "var(--text-small)", color: "var(--text-secondary)", marginTop: 28 }}>
        To change your password, <Link href={ROUTES.forgotPassword} style={{ color: "var(--brand)" }}>request a reset link</Link>.
      </p>
    </AccountChrome>
  )
}
