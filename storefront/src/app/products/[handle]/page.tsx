import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { AddToCartForm } from "@/components/live/product/AddToCartForm"
import { ProductTabs } from "@/components/live/product/ProductTabs"
import { ShotPanel } from "@/components/live/product/ShotPanel"
import { getCatalog, getCertificates, type ProductView, type VariantView } from "@/lib/catalog"
import { byLot, type Certificate } from "@/lib/data"
import { normaliseLot } from "@/lib/format"
import { SHOP } from "@/lib/config"
import { ROUTES } from "@/lib/routes"

export const dynamic = "force-dynamic"

type Params = Promise<{ handle: string }>
type Search = Promise<{ size?: string }>

/** "10 mg" → "10", "5 + 5 mg" → "5 + 5", "5,000 IU" stays — the live ?size= value. */
const sizeParam = (label: string) => label.replace(/\s*mg$/i, "")

async function load(handle: string, size?: string) {
  const [all, certs] = await Promise.all([getCatalog(), getCertificates()])
  const p = all.find((x) => x.slug === handle)
  if (!p) return null
  const v = (size && p.variants.find((x) => sizeParam(x.label) === size)) || p.primary
  // Certificate of the selected size's lot (pending lots have no published certificate).
  const found = v.lot ? byLot(certs).get(normaliseLot(v.lot)) ?? null : null
  // `lab`: the lot's lab result (shown in the facts line, as on the live site, even before the
  // certificate is published). `cert`: only a published certificate (tabs, image panel).
  const lab = found && found.status !== "withdrawn" ? found : null
  const cert: Certificate | null = found && found.status !== "pending" ? found : null
  return { p, v, cert, lab }
}

export async function generateMetadata({ params, searchParams }: { params: Params; searchParams: Search }): Promise<Metadata> {
  const r = await load((await params).handle, (await searchParams).size)
  if (!r) return {}
  return {
    title: r.p.name,
    description: r.p.lead || undefined,
    alternates: { canonical: ROUTES.product(r.p.slug) },
  }
}

/** The coa rows shown on the product page and in the image panel. */
function coaRows(c: Certificate | null) {
  if (!c || c.status === "pending") return null
  return [
    { k: "PURITY", v: c.purity ? `${c.purity}%` : "—" },
    { k: "METHOD", v: c.method },
    { k: "LABORATORY", v: c.lab },
    ...(c.issued_at ? [{ k: "TESTED", v: c.issued_at.slice(0, 7) }] : []),
    { k: "IDENTITY", v: c.identity || "Confirmed" },
    { k: "SPECIFICATION", v: c.specification || "≥ 99.0 %" },
  ]
}

/** Spec rows: the stored spec with SIZE/LOT reflecting the selected size. */
function specRows(p: ProductView, v: VariantView) {
  return p.spec.map((r) => (r.k === "SIZE" ? { ...r, v: v.label } : r.k === "LOT" && v.lot ? { ...r, v: v.lot } : r))
}

/** Product page — layout converted from the live hplpeptides.ie product page. */
export default async function ProductPage({ params, searchParams }: { params: Params; searchParams: Search }) {
  const r = await load((await params).handle, (await searchParams).size)
  if (!r) notFound()
  const { p, v, cert, lab } = r
  const coa = coaRows(cert)
  const eyebrow = [p.klass, v.label === "Standard" ? null : v.label].filter(Boolean).join(" · ").toUpperCase()
  const facts: { text: string; color?: string }[] = [
    ...(lab?.purity ? [{ text: `${lab.purity}% HPLC`, color: "var(--success)" }] : []),
    ...(v.lot && lab ? [{ text: `Lot ${v.lot}` }] : []),
    { text: v.inStock ? "In stock" : "Out of stock" },
  ]
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    url: `${SHOP.siteUrl}${ROUTES.product(p.slug)}`,
    sku: v.sku,
    category: p.category,
    description: p.lead,
    offers: {
      "@type": "Offer",
      price: v.price.toFixed(2),
      priceCurrency: "EUR",
      availability: v.inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      url: `${SHOP.siteUrl}${ROUTES.product(p.slug)}`,
      seller: { "@type": "Organization", name: "HPL Peptides" },
    },
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <div data-m="cols2" data-product-page style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr) minmax(0,1fr)", background: "var(--surface)" }}>
        <div style={{ minWidth: 0, padding: "calc(116px + var(--hpl-maintenance-notice-height)) clamp(24px,3.4vw,56px) 88px" }}>
          {eyebrow && <div style={{ fontFamily: "var(--font-mono)", fontSize: "var(--text-micro)", letterSpacing: "var(--tracking-eyebrow)", color: "var(--text-secondary)" }}>{eyebrow}</div>}
          <h1 style={{ fontSize: "var(--text-display)", lineHeight: "var(--leading-display)", fontWeight: "var(--weight-light)", letterSpacing: "var(--tracking-display)", margin: "14px 0 0" }}>{p.name}</h1>
          {p.lead && p.lead !== p.klass && (
            <p style={{ fontSize: "var(--text-lead)", lineHeight: "var(--leading-body)", color: "var(--text-secondary)", margin: "16px 0 0", maxWidth: "52ch" }}>{p.lead}</p>
          )}
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 18, fontFamily: "var(--font-mono)", fontSize: "var(--text-caption)", color: "var(--text-secondary)" }}>
            {facts.map((f, i) => (
              <span key={f.text} style={{ display: "contents" }}>
                {i > 0 ? <span aria-hidden="true">·</span> : null}
                <span style={f.color ? { color: f.color } : undefined}>{f.text}</span>
              </span>
            ))}
          </div>
          <AddToCartForm
            variantId={v.id}
            price={v.priceText}
            inStock={v.inStock}
            productName={p.name}
            sizes={
              p.variants.length > 1
                ? p.variants.map((x) => ({
                    id: x.id,
                    label: x.label,
                    price: x.priceText,
                    href: `${ROUTES.product(p.slug)}?size=${encodeURIComponent(sizeParam(x.label))}`,
                    selected: x.id === v.id,
                    inStock: x.inStock,
                  }))
                : []
            }
          />
          <ProductTabs
            description={p.descriptionHtml}
            spec={specRows(p, v)}
            coa={coa}
            lotNumber={cert ? v.lot : null}
            coaHref={cert && v.lot ? ROUTES.coaLot(v.lot) : null}
            research={p.research}
            terms={p.terms}
            imageUrl={p.imageUrl}
          />
        </div>
        <ShotPanel
          productName={p.name}
          imageUrl={p.imageUrl}
          galleryUrls={[]}
          coa={coa}
          lotNumber={cert ? v.lot : null}
          coaFileUrl={cert?.document_url ?? null}
          testingLab={cert?.lab ?? "Independent laboratory"}
        />
      </div>
    </>
  )
}

