import type { Metadata } from "next"
import Link from "next/link"
import type { CSSProperties } from "react"
import { ARTICLES, type Article } from "@/lib/content"
import { ROUTES } from "@/lib/routes"

export const metadata: Metadata = {
  title: "Guides",
  description: "Reference material for researchers: analytical methodology, how to read a chromatogram, and the handling and storage of lyophilised material.",
  alternates: { canonical: "/learn" },
}

const TOPICS = ["Documents", "Certificates", "Analysis", "Handling", "Sourcing", "Compliance"]
const CHIP_STYLE: CSSProperties = { height: "44px", padding: "0 18px", display: "inline-flex", alignItems: "center", borderRadius: "var(--radius-pill)", fontFamily: "var(--font-sans)", fontSize: "var(--text-small)", fontWeight: "var(--weight-medium)" }

function GuideCard({ article: a }: { article: Article }) {
  return (
    <Link style={{ display: "block", color: "var(--text-primary)" }} href={ROUTES.guide(a.slug)}>
      <span data-tilt="glow" style={{ display: "block", height: "200px", borderRadius: "var(--radius-md)", background: "var(--surface-sunken)", ...(a.image ? { backgroundImage: `url("${a.image}")` } : {}), backgroundSize: "cover", backgroundPosition: "50% 50%", border: "1px solid var(--border-light)" }} />
      <span style={{ display: "block", fontFamily: "var(--font-mono)", fontSize: "var(--text-micro)", letterSpacing: "var(--tracking-eyebrow)", color: "var(--text-secondary)", marginTop: "16px" }}>{a.category.toUpperCase()}</span>
      <h2 style={{ fontSize: "var(--text-card-title)", fontWeight: "var(--weight-medium)", letterSpacing: "var(--tracking-title)", margin: "8px 0 0", maxWidth: "28ch" }}>{a.title}</h2>
      <p style={{ fontSize: "var(--text-small)", lineHeight: "var(--leading-body)", color: "var(--text-secondary)", margin: "8px 0 0", maxWidth: "40ch" }}>{a.summary}</p>
      <span style={{ display: "block", fontFamily: "var(--font-mono)", fontSize: "var(--text-caption)", color: "var(--text-secondary)", marginTop: "8px" }}>{a.minutes} MIN READ</span>
    </Link>
  )
}

/** Guides index — markup converted from the live /learn page. */
export default async function LearnPage({ searchParams }: { searchParams: Promise<{ topic?: string }> }) {
  const { topic } = await searchParams
  const list = topic ? ARTICLES.filter((a) => a.category.toLowerCase() === topic) : ARTICLES
  return (
    <>
<div style={{ background: "var(--surface-tint)", padding: "calc(116px + var(--hpl-maintenance-notice-height)) 24px clamp(20px,2.6vw,38px)" }}><div style={{ maxWidth: "1240px", margin: "0 auto" }}><div style={{ fontFamily: "var(--font-mono)", fontSize: "var(--text-micro)", letterSpacing: "var(--tracking-eyebrow)", color: "var(--text-secondary)" }}>LEARN</div><h1 style={{ fontSize: "var(--text-display)", lineHeight: "var(--leading-display)", fontWeight: "var(--weight-light)", letterSpacing: "var(--tracking-display)", margin: "14px 0 0" }}>Guides.</h1><p style={{ fontSize: "var(--text-lead)", lineHeight: "var(--leading-body)", color: "var(--text-secondary)", margin: "14px 0 0", maxWidth: "62ch" }}>Reference material for researchers: analytical methodology, how to read a chromatogram, and the handling and storage of lyophilised material.</p><div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginTop: "26px" }}>{[{ key: "", name: "All" }, ...TOPICS.map((t) => ({ key: t.toLowerCase(), name: t }))].map((t) => (
<Link key={t.name} className="hpl-chip" aria-current={(topic || "") === t.key ? "page" : undefined} style={CHIP_STYLE} href={t.key ? ROUTES.learnTopic(t.key) : ROUTES.learn}>{t.name}</Link>))}</div></div></div><div style={{ background: "var(--surface-tint)", padding: "clamp(24px,3vw,44px) 24px clamp(46px,6.1vw,88px)", minHeight: "40vh" }}><div style={{ maxWidth: "1240px", margin: "0 auto" }}><div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(300px,100%),1fr))", gap: "24px" }}>{list.map((a) => <GuideCard key={a.slug} article={a} />)}</div></div></div>
    </>
  )
}
