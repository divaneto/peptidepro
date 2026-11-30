import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ARTICLES, LEARN_FOOTNOTE } from "@/lib/content"
import { ROUTES } from "@/lib/routes"

type Params = Promise<{ slug: string }>

export function generateStaticParams() {
  return ARTICLES.map((a) => ({ slug: a.slug }))
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params
  const a = ARTICLES.find((x) => x.slug === slug)
  return a ? { title: a.title, description: a.summary, alternates: { canonical: ROUTES.guide(a.slug) } } : {}
}

/** Guide page — markup converted from the live hplpeptides.ie /learn/[slug] pages. */
export default async function ArticlePage({ params }: { params: Params }) {
  const { slug } = await params
  const a = ARTICLES.find((x) => x.slug === slug)
  if (!a) notFound()
  const more = ARTICLES.filter((x) => x.slug !== a.slug).slice(0, 3)
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: a.title,
    datePublished: a.datePublished,
    dateModified: a.dateModified,
    author: { "@type": "Organization", name: "HPL Peptides" },
    publisher: { "@type": "Organization", name: "HPL Peptides" },
  }
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <article style={{ padding: "calc(116px + var(--hpl-maintenance-notice-height)) 24px clamp(46px,6.1vw,88px)" }}>
        <div style={{ maxWidth: "720px", margin: "0 auto" }}>
          <div style={{ fontFamily: "var(--font-mono)", fontSize: "var(--text-micro)", letterSpacing: "var(--tracking-eyebrow)", color: "var(--text-secondary)" }}>{a.category.toUpperCase()}</div>
          <h1 style={{ fontSize: "var(--text-display)", lineHeight: "var(--leading-display)", fontWeight: "var(--weight-light)", letterSpacing: "var(--tracking-display)", margin: "14px 0 0" }}>{a.title}</h1>
          <div style={{ display: "flex", gap: "14px", marginTop: "16px", fontFamily: "var(--font-mono)", fontSize: "var(--text-micro)", color: "var(--text-muted)" }}>
            <time dateTime={a.datePublished ?? undefined}>{a.date}</time>
            <span>{a.minutes} MIN READ</span>
          </div>
          <div style={{ height: "340px", borderRadius: "var(--radius-md)", marginTop: "32px", ...(a.image ? { backgroundImage: `url("${a.image}")` } : { background: "var(--surface-sunken)" }), backgroundSize: "cover", backgroundPosition: "center", border: "1px solid var(--border-light)" }} />
          <div className="hpl-prose" style={{ marginTop: "32px" }} dangerouslySetInnerHTML={{ __html: a.html }} />
          <p style={{ fontSize: "var(--text-micro)", lineHeight: 1.6, color: "var(--text-muted)", margin: "40px 0 0", paddingTop: "20px", borderTop: "1px solid var(--border-light)" }}>{LEARN_FOOTNOTE}</p>
          <div style={{ marginTop: "40px" }}>
            <h2 style={{ fontSize: "var(--text-card-title)", fontWeight: "var(--weight-medium)", margin: "0" }}>More guides</h2>
            <div style={{ display: "grid", gap: "0", marginTop: "12px" }}>
              {more.map((m) => (
                <Link key={m.slug} style={{ padding: "14px 0", borderBottom: "1px solid var(--border-light)", fontSize: "var(--text-small)", color: "var(--text-primary)" }} href={ROUTES.guide(m.slug)}>{m.title}</Link>
              ))}
            </div>
          </div>
        </div>
      </article>
    </>
  )
}
