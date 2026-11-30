import type { Metadata } from "next"
import Link from "next/link"
import { ARTICLES } from "@/lib/content"

export const metadata: Metadata = { title: "Guides", description: "Reference material for researchers: analytical methodology, certificates, handling and regulatory updates." }

export default async function LearnPage({ searchParams }: { searchParams: Promise<{ topic?: string }> }) {
  const { topic } = await searchParams
  const topics = [...new Set(ARTICLES.map((a) => a.category))]
  const list = topic ? ARTICLES.filter((a) => a.category.toLowerCase() === topic) : ARTICLES
  return (
    <div className="container">
      <div className="page-head">
        <p className="eyebrow">Learn</p>
        <h1 className="display" style={{ fontSize: "clamp(32px, 4vw, 40px)" }}>Guides.</h1>
        <p className="lead">Reference material for researchers: analytical methodology, how to read a chromatogram, and the handling and storage of lyophilised material.</p>
        <div className="row">
          <Link href="/learn" className={`chip${!topic ? " active" : ""}`}>All</Link>
          {topics.map((t) => <Link key={t} href={`/learn?topic=${t.toLowerCase()}`} className={`chip${topic === t.toLowerCase() ? " active" : ""}`}>{t}</Link>)}
        </div>
      </div>
      <div className="grid grid-3">
        {list.map((a) => (
          <Link key={a.slug} href={`/learn/${a.slug}`} className="card stack" style={{ display: "block" }}>
            <p className="eyebrow">{a.category}</p>
            <h2 style={{ fontSize: 18, letterSpacing: "var(--tracking-title)", fontWeight: 500 }}>{a.title}</h2>
            <p className="small secondary">{a.summary}…</p>
            <p className="mono caption secondary">{a.date} · {a.minutes} min read</p>
          </Link>
        ))}
      </div>
    </div>
  )
}
