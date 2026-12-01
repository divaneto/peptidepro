import type { Metadata } from "next"
import Link from "next/link"
import faq from "../../../content/faq.json"
import { Faq } from "@/components/live/Faq"

export const metadata: Metadata = { title: "Help", description: "How certificates work, how to pay, how orders ship, and how to return one.", alternates: { canonical: "/help" } }

const FAQ = faq as Record<"home" | "help", { q: string; a: string }[]>

/** Help — markup converted from the live /help page. */
export default function HelpPage() {
  return (
    <>
<div style={{ background: "var(--surface-tint)", padding: "calc(116px + var(--hpl-maintenance-notice-height)) 24px clamp(20px,2.6vw,38px)" }}><div style={{ maxWidth: "1240px", margin: "0 auto" }}><div style={{ fontFamily: "var(--font-mono)", fontSize: "var(--text-micro)", letterSpacing: "var(--tracking-eyebrow)", color: "var(--text-secondary)" }}>HELP</div><h1 style={{ fontSize: "var(--text-display)", lineHeight: "var(--leading-display)", fontWeight: "var(--weight-light)", letterSpacing: "var(--tracking-display)", margin: "14px 0 0" }}>Questions, answered.</h1><p style={{ fontSize: "var(--text-lead)", lineHeight: "var(--leading-body)", color: "var(--text-secondary)", margin: "14px 0 0", maxWidth: "62ch" }}>How certificates work, how to pay, how orders ship, and how to return one.</p></div></div><div style={{ background: "var(--surface-tint)", padding: "clamp(24px,3vw,44px) 24px clamp(46px,6.1vw,88px)" }}><div style={{ maxWidth: "820px", margin: "0 auto" }}><Faq items={FAQ.help} /><div style={{ marginTop: "40px", padding: "24px 26px", border: "1px solid var(--border-light)", borderRadius: "var(--radius-md)", background: "var(--surface)" }}><div style={{ fontSize: "var(--text-card-title)", fontWeight: "var(--weight-medium)" }}>Still stuck?</div><p style={{ fontSize: "var(--text-small)", lineHeight: "var(--leading-body)", color: "var(--text-secondary)", margin: "8px 0 16px" }}>Send us the question — or a photograph of a vial label if a lot number is not coming up.</p><Link className="hpl-btn-primary" style={{ display: "inline-flex", alignItems: "center", height: "48px", padding: "0 24px", borderRadius: "var(--radius-pill)", fontSize: "var(--text-small)", fontWeight: "var(--weight-medium)" }} href="/contact">Contact us</Link></div></div></div>
    </>
  )
}
