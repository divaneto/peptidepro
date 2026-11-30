import type { Metadata } from "next"
import Link from "next/link"
import { SHOP } from "@/lib/config"
import { FAQ } from "./faq"

export const metadata: Metadata = { title: "Help" }

export default function HelpPage() {
  return (
    <div className="container" style={{ maxWidth: 820 }}>
      <div className="page-head">
        <p className="eyebrow">Help</p>
        <h1 className="display" style={{ fontSize: "clamp(32px, 4vw, 40px)" }}>Questions, answered.</h1>
        <p className="lead">How certificates work, how to pay, how orders ship, and how to return one.</p>
      </div>
      <div className="faq">
        {FAQ.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
      </div>
      <p className="small secondary" style={{ marginTop: 32 }}>
        Still stuck? <Link href="/contact" style={{ color: "var(--brand)" }}>Contact us</Link> or email {SHOP.email}.
      </p>
    </div>
  )
}
