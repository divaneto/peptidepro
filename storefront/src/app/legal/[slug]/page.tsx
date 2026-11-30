import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { SHOP } from "@/lib/config"
import { LEGAL } from "@/lib/content"

type Params = Promise<{ slug: string }>

export function generateStaticParams() {
  return Object.keys(LEGAL).map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params
  const page = LEGAL[slug]
  return page ? { title: page.title, description: page.summary, alternates: { canonical: `/legal/${slug}` } } : {}
}

/** Legal page — markup converted from the live hplpeptides.ie legal pages. */
export default async function LegalPage({ params }: { params: Params }) {
  const page = LEGAL[(await params).slug]
  if (!page) notFound()
  return (
    <div style={{ padding: "calc(116px + var(--hpl-maintenance-notice-height)) 24px clamp(46px,6.1vw,88px)" }}>
      <div style={{ maxWidth: "720px", margin: "0 auto" }}>
        <div style={{ fontFamily: "var(--font-mono)", fontSize: "var(--text-micro)", letterSpacing: "var(--tracking-eyebrow)", color: "var(--text-secondary)" }}>LEGAL</div>
        <h1 style={{ fontSize: "var(--text-display)", lineHeight: "var(--leading-display)", fontWeight: "var(--weight-light)", letterSpacing: "var(--tracking-display)", margin: "14px 0 0" }}>{page.title}</h1>
        {page.updated && (
          <div style={{ fontFamily: "var(--font-mono)", fontSize: "var(--text-micro)", color: "var(--text-muted)", marginTop: "14px" }}>LAST UPDATED {page.updated.toUpperCase()}</div>
        )}
        {page.summary && (
          <p style={{ fontSize: "var(--text-lead)", lineHeight: "var(--leading-body)", color: "var(--text-secondary)", margin: "18px 0 0" }}>{page.summary}</p>
        )}
        <div className="hpl-prose" style={{ marginTop: "32px" }} dangerouslySetInnerHTML={{ __html: page.html }} />
        <div style={{ marginTop: "40px", paddingTop: "20px", borderTop: "1px solid var(--border-light)", fontFamily: "var(--font-mono)", fontSize: "var(--text-micro)", lineHeight: 1.7, color: "var(--text-muted)" }}>
          {SHOP.company}
          <br />
          {SHOP.companyId.replace(/^UIC\s*/, "UIC ")}
        </div>
      </div>
    </div>
  )
}
