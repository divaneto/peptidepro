import type { Metadata } from "next"
import Link from "next/link"
import { findCertificate, listCertificates, type Certificate } from "@/lib/data"
import { date } from "@/lib/format"

export const metadata: Metadata = { title: "COA library — look up a lot number" }
export const dynamic = "force-dynamic"

function CertCard({ c, highlight }: { c: Certificate; highlight?: boolean }) {
  return (
    <article className="cert" style={{ boxShadow: highlight ? undefined : "none", borderColor: highlight ? "var(--brand)" : undefined }}>
      <div className="spread" style={{ alignItems: "center" }}>
        <span className="mono" style={{ fontWeight: 500 }}>{c.lot_number}</span>
        <span className={`badge${c.status === "withdrawn" ? " danger" : ""}`}>{c.status === "withdrawn" ? "Withdrawn" : "Released"}</span>
      </div>
      <p style={{ fontWeight: 500, margin: "12px 0" }}>
        {c.product_handle ? <Link href={`/products/${c.product_handle}`}>{c.product_title}</Link> : c.product_title}
      </p>
      <dl style={{ margin: 0 }}>
        <div className="cert-row"><dt>Purity</dt><dd className={c.status === "withdrawn" ? "" : "success"}>{c.purity ? `${c.purity}%` : "—"}</dd></div>
        <div className="cert-row"><dt>Method</dt><dd>{c.method}</dd></div>
        <div className="cert-row"><dt>Issued</dt><dd>{date(c.issued_at)}</dd></div>
        <div className="cert-row"><dt>Lab</dt><dd>{c.lab}</dd></div>
      </dl>
      <p className="small" style={{ marginTop: 14 }}>
        {c.document_url
          ? <a href={c.document_url} target="_blank" rel="noreferrer" className="link-arrow" style={{ color: "var(--brand)" }}>View certificate →</a>
          : <span className="secondary">Document not yet uploaded</span>}
      </p>
    </article>
  )
}

export default async function CoaLibrary({ searchParams }: { searchParams: Promise<{ lot?: string }> }) {
  const { lot } = await searchParams
  const [all, found] = await Promise.all([listCertificates(), lot ? findCertificate(lot) : Promise.resolve(null)])

  return (
    <div className="container">
      <div className="page-head">
        <p className="eyebrow">Verification</p>
        <h1 className="display" style={{ fontSize: "clamp(32px, 4vw, 40px)" }}>Look up a lot number.</h1>
        <p className="lead">
          Every released lot is independently tested, and its certificate is published here as soon as the result returns. Enter
          the number printed on your vial — or on the label of a vial you are thinking of buying — and the certificate for that
          exact batch is returned.
        </p>
        <form className="row" action="/coa-library" style={{ maxWidth: 520 }}>
          <label className="sr-only" htmlFor="lot">Lot number</label>
          <input className="input mono" id="lot" name="lot" placeholder="e.g. RT/202602" defaultValue={lot} style={{ flex: 1 }} required />
          <button className="btn btn-primary" type="submit">Look up</button>
        </form>
        {lot && !found && (
          <p className="alert" style={{ maxWidth: 520 }}>
            No published certificate matches “{lot}”. Check the number on the vial label, or the lot may still be at the laboratory.
          </p>
        )}
      </div>

      {found && (
        <div style={{ maxWidth: 520, marginBottom: 48 }}>
          <CertCard c={found} highlight />
        </div>
      )}

      <div className="spread" style={{ marginBottom: 20 }}>
        <h2 className="subheading">{all.length} certificates published</h2>
      </div>
      <div className="grid grid-3">{all.map((c) => <CertCard key={c.id} c={c} />)}</div>
      <p className="small secondary" style={{ marginTop: 40, maxWidth: 760 }}>
        Purity is measured by reversed-phase HPLC; identity is confirmed by mass spectrometry against the theoretical molecular
        weight. Certificates are published unedited, including lots that fall below specification and are withdrawn. Capitals,
        spacing and punctuation do not matter — rt202602 finds the same certificate as RT/202602.
      </p>
    </div>
  )
}
