import Link from "next/link"
import type { ReactNode } from "react"
import { signOut } from "@/lib/actions/account"
import { ROUTES } from "@/lib/routes"
import { PageShell } from "@/components/live/shop"

const NAV = [
  ["Dashboard", ROUTES.account],
  ["Orders", ROUTES.accountOrders],
  ["Addresses", ROUTES.accountAddresses],
  ["Account details", ROUTES.accountDetails],
] as const

const CHIP = { height: "44px", padding: "0 18px", display: "inline-flex", alignItems: "center", borderRadius: "var(--radius-pill)", fontFamily: "var(--font-sans)", fontSize: "var(--text-small)", fontWeight: "var(--weight-medium)" } as const

/** Account area chrome — live page shell + chip navigation (WooCommerce My Account classes). */
export default function AccountChrome({ active, title, intro, children }: { active: string; title: ReactNode; intro?: ReactNode; children: ReactNode }) {
  return (
    <PageShell eyebrow="ACCOUNT" title={title} intro={intro}>
      <div className="woocommerce-account">
        <nav className="woocommerce-MyAccount-navigation" aria-label="Account" style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 28, paddingBottom: 20, borderBottom: "1px solid var(--border-light)" }}>
          {NAV.map(([label, href]) => (
            <Link key={href} className="hpl-chip" aria-current={active === href ? "page" : undefined} style={CHIP} href={href}>{label}</Link>
          ))}
          <form action={signOut} style={{ marginLeft: "auto" }}>
            <button className="hpl-chip" type="submit" style={{ ...CHIP, border: "none", cursor: "pointer", background: "none" }}>Sign out</button>
          </form>
        </nav>
        <div className="woocommerce-MyAccount-content" style={{ marginTop: 28 }}>{children}</div>
      </div>
    </PageShell>
  )
}
