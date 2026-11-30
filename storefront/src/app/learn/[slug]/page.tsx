import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ARTICLES } from "@/lib/content"

type Params = Promise<{ slug: string }>

export function generateStaticParams() {
  return ARTICLES.map((a) => ({ slug: a.slug }))
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params
  const a = ARTICLES.find((x) => x.slug === slug)
  return a ? { title: a.title, description: a.summary } : {}
}

export default async function ArticlePage({ params }: { params: Params }) {
  const { slug } = await params
  const a = ARTICLES.find((x) => x.slug === slug)
  if (!a) notFound()
  return (
    <article className="container" style={{ maxWidth: 760 }}>
      <div className="page-head">
        <p className="eyebrow"><Link href="/learn">Learn</Link> · {a.category}</p>
        <h1 className="display" style={{ fontSize: "clamp(30px, 4vw, 40px)" }}>{a.title}</h1>
        <p className="mono caption secondary">{a.date} · {a.minutes} min read</p>
      </div>
      <div className="prose" style={{ maxWidth: "none" }} dangerouslySetInnerHTML={{ __html: a.html }} />
      <p className="notice" style={{ marginTop: 40 }}>
        This article is for information only. Products sold on this site are for in-vitro laboratory research use only and are
        not for human or veterinary use.
      </p>
    </article>
  )
}
