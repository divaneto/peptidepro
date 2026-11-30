import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { LEGAL } from "@/lib/content"
import { SHOP } from "@/lib/config"

type Params = Promise<{ slug: string }>

export function generateStaticParams() {
  return Object.keys(LEGAL).map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const page = LEGAL[(await params).slug]
  return page ? { title: page.title, description: page.summary } : {}
}

export default async function LegalPage({ params }: { params: Params }) {
  const page = LEGAL[(await params).slug]
  if (!page) notFound()
  return (
    <div className="container" style={{ maxWidth: 820 }}>
      <div className="page-head">
        <p className="eyebrow">Legal</p>
        <h1 className="display" style={{ fontSize: "clamp(32px, 4vw, 40px)" }}>{page.title}</h1>
        {page.updated && <p className="eyebrow">Last updated {page.updated}</p>}
        <p className="lead">{page.summary}</p>
      </div>
      <div className="prose" dangerouslySetInnerHTML={{ __html: page.html }} />
      <p className="caption secondary" style={{ marginTop: 40 }}>{SHOP.company} · {SHOP.companyId}</p>
    </div>
  )
}
