import type { Metadata } from "next"
import Link from "next/link"
import { SHOP } from "@/lib/config"

export const metadata: Metadata = { title: "Contact" }

export default function ContactPage() {
  return (
    <div className="container" style={{ maxWidth: 820 }}>
      <div className="page-head">
        <p className="eyebrow">Contact</p>
        <h1 className="display" style={{ fontSize: "clamp(32px, 4vw, 40px)" }}>Get in touch.</h1>
        <p className="lead">Questions about an order, a lot number or a specification. We reply within one working day.</p>
      </div>
      <div className="grid grid-3">
        <div className="card stack"><p className="eyebrow">Email</p><a href={`mailto:${SHOP.email}`} style={{ color: "var(--brand)", fontWeight: 500 }}>{SHOP.email}</a></div>
        <div className="card stack"><p className="eyebrow">Hours</p><p>Mon–Fri 09:00–17:30</p></div>
        <div className="card stack">
          <p className="eyebrow">Checking a lot number?</p>
          <p className="small secondary">You do not need us for that — the <Link href="/coa-library" style={{ color: "var(--brand)" }}>COA library</Link> returns the certificate for any released lot, with no account and no order required.</p>
        </div>
      </div>
      <p className="caption secondary" style={{ marginTop: 32 }}>{SHOP.company}<br />{SHOP.companyId}</p>
    </div>
  )
}
