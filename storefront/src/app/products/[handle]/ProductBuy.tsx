"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState, useTransition } from "react"
import Vial from "@/components/Vial"
import { addToCart } from "@/lib/actions"
import { date, money } from "@/lib/format"

export type BuyVariant = {
  id: string
  title: string
  price: number
  available: boolean
  lot: string | null
  certificate: {
    lot_number: string; purity: string | null; method: string; lab: string
    issued_at: string | null; document_url: string | null; status: "released" | "withdrawn" | "pending"
  } | null
}

const TABS = ["About", "Quality assurance", "Research", "Terms of sale"] as const

export default function ProductBuy(props: {
  title: string; subtitle: string; description: string; optionTitle: string; thumbnail: string | null; variants: BuyVariant[]; email: string
}) {
  const { title, subtitle, description, optionTitle, thumbnail, variants, email } = props
  const router = useRouter()
  const [selected, setSelected] = useState(() => (variants.find((v) => v.available) || variants[0]).id)
  const [tab, setTab] = useState<(typeof TABS)[number]>("About")
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)
  const [pending, start] = useTransition()
  const v = variants.find((x) => x.id === selected)!
  const strength = v.title !== "Standard" ? v.title : null
  const cert = v.certificate

  const add = () =>
    start(async () => {
      const r = await addToCart(v.id, 1)
      setMsg(r.ok ? { ok: true, text: "Added to your basket." } : { ok: false, text: r.error })
      if (r.ok) router.refresh()
    })

  return (
    <div className="pdp">
      <div className="pdp-info">
        <p className="eyebrow">{[subtitle, strength].filter(Boolean).join(" · ")}</p>
        <h1 className="display" style={{ fontSize: "clamp(30px, 3.2vw, 36px)", marginTop: 12 }}>{title}</h1>
        <p className="lead" style={{ marginTop: 16, fontSize: 17 }}>{title} research material supplied as a sealed lyophilised vial.</p>
        <p className={`mono small ${v.available ? "secondary" : ""}`} style={{ marginTop: 24, color: v.available ? undefined : "var(--danger)" }}>
          {v.available ? "In stock" : "Out of stock"}
        </p>
        <button className="buy-btn" style={{ marginTop: 24 }} onClick={add} disabled={!v.available || pending}>
          <span>{pending ? "Adding…" : v.available ? "Add to basket" : "Unavailable"}</span>
          <span className="mono">{money(v.price)}</span>
        </button>
        {msg && (
          <p className="small" style={{ marginTop: 12, color: msg.ok ? "var(--success)" : "var(--danger)" }}>
            {msg.text} {msg.ok && <Link href="/cart" className="link-arrow" style={{ color: "var(--brand)" }}>View basket →</Link>}
          </p>
        )}
        {variants.length > 1 && (
          <>
            <p className="label" style={{ marginTop: 24 }}>{optionTitle}</p>
            <div className="row" style={{ marginTop: 10 }}>
              {variants.map((x) => (
                <button key={x.id} className={`variant${x.id === selected ? " active" : ""}`} disabled={!x.available} onClick={() => setSelected(x.id)}>
                  {x.title} <small>{x.available ? money(x.price) : "Unavailable"}</small>
                </button>
              ))}
            </div>
          </>
        )}
        <p className="mono caption secondary" style={{ marginTop: 16 }}>Tracked dispatch &nbsp;·&nbsp; Guest checkout</p>

        <div className="tabs" role="tablist">
          {TABS.map((t) => (
            <button key={t} role="tab" aria-selected={tab === t} className={tab === t ? "active" : ""} onClick={() => setTab(t)}>{t}</button>
          ))}
        </div>
        <div className="prose" style={{ marginTop: 24 }}>
          {tab === "About" && (
            <>
              <p>{description || `${title} is a synthetic peptide supplied as a lyophilised research material for laboratory and analytical applications.`}</p>
              <h2>Product specifications</h2>
              <ul>
                <li><strong>Product:</strong> {title}</li>
                {variants.length > 0 && <li><strong>{optionTitle}:</strong> {variants.map((x) => x.title).join(" or ")}</li>}
                <li><strong>Form:</strong> Lyophilised synthetic peptide</li>
                <li><strong>Intended use:</strong> Laboratory and analytical research only</li>
                <li><strong>Documentation:</strong> Batch certificate of analysis where issued</li>
              </ul>
            </>
          )}
          {tab === "Quality assurance" && (
            <>
              <p>Every lot is sent to an independent laboratory for reversed-phase HPLC purity testing, with identity confirmed by mass spectrometry against the theoretical molecular weight.</p>
              <p>Any purity value or certificate is stated only when it is supported by documentation for the specific batch. Where a lot is still at the laboratory, no purity figure is claimed.</p>
            </>
          )}
          {tab === "Research" && (
            <p>Suitable for legitimate laboratory contexts such as analytical characterisation, identity/reference comparison, method development, stability or compatibility studies, and controlled in-vitro research where applicable.</p>
          )}
          {tab === "Terms of sale" && (
            <>
              <p><strong>FOR RESEARCH USE ONLY.</strong> Not for human or veterinary administration, consumption, injection, clinical, therapeutic, diagnostic, cosmetic, nutritional or household use. For use by qualified research personnel in appropriate laboratory environments only.</p>
              <p>Sealed vials may be returned within 14 days. Read the full <Link href="/legal/terms">terms of sale</Link> or email {email}.</p>
            </>
          )}
        </div>

        <div className="cert" style={{ marginTop: 40, boxShadow: "none" }}>
          <p className="eyebrow">Certificate of analysis</p>
          <p style={{ fontWeight: 500, marginTop: 6 }}>{title}{strength ? ` · ${strength}` : ""}</p>
          {cert ? (
            <>
              <dl style={{ margin: "16px 0 0" }}>
                <div className="cert-row"><dt>Lot number</dt><dd>{cert.lot_number}</dd></div>
                <div className="cert-row"><dt>HPLC purity</dt><dd className="success">{cert.purity ? `${cert.purity}%` : "—"}</dd></div>
                <div className="cert-row"><dt>Method</dt><dd>{cert.method}</dd></div>
                <div className="cert-row"><dt>Testing lab</dt><dd>{cert.lab}</dd></div>
                <div className="cert-row"><dt>Date of analysis</dt><dd>{date(cert.issued_at)}</dd></div>
              </dl>
              {cert.status === "withdrawn" && <p className="alert" style={{ marginTop: 12 }}>This lot was withdrawn after testing below specification.</p>}
              <p style={{ marginTop: 16 }}>
                {cert.document_url
                  ? <a className="link-arrow" style={{ color: "var(--brand)" }} href={cert.document_url} target="_blank" rel="noreferrer">View certificate →</a>
                  : <Link className="link-arrow" href={`/coa-library?lot=${encodeURIComponent(cert.lot_number)}`}>Open in COA library →</Link>}
              </p>
            </>
          ) : (
            <p className="small secondary" style={{ marginTop: 12 }}>
              No certificate has been issued for this lot yet. No purity figure is claimed until the laboratory returns.
            </p>
          )}
        </div>
      </div>
      <div className="pdp-media">
        <div className="vial-frame tall">
          {thumbnail ? <img src={thumbnail} alt={title} /> : <Vial name={title} strength={strength} purity={cert?.status === "released" ? cert.purity : null} />}
        </div>
      </div>
    </div>
  )
}
