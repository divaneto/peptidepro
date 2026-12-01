import type { Metadata } from "next"
import Link from "next/link"
import type { CSSProperties } from "react"
import { getCertificates } from "@/lib/catalog"
import type { Certificate } from "@/lib/data"
import { normaliseLot, shortDate } from "@/lib/format"
import { ROUTES } from "@/lib/routes"

export const metadata: Metadata = {
  title: "COA library",
  description: "Look up a lot number. Every released lot is independently tested and its certificate published here as soon as the result returns.",
  alternates: { canonical: "/coa-library" },
}
export const dynamic = "force-dynamic"

const SUGGESTION_STYLE: CSSProperties = { height: "44px", padding: "0 18px", display: "inline-flex", alignItems: "center", borderRadius: "var(--radius-pill)", fontFamily: "var(--font-mono)", fontSize: "var(--text-caption)" }
const ROW: CSSProperties = { display: "grid", gridTemplateColumns: "98px 1fr", gap: "10px", padding: "7px 0", borderBottom: "1px solid var(--border-light)" }

/** Certificate card — live markup. */
function CertCard({ cert: c }: { cert: Certificate }) {
  const withdrawn = c.status === "withdrawn"
  const rows: [string, string, boolean?][] = [
    ["PURITY", c.purity ? `${c.purity}%` : "—", !withdrawn],
    ["METHOD", c.method],
    ...(c.issued_at ? ([["ISSUED", shortDate(c.issued_at)]] as [string, string][]) : []),
    ["LAB", c.lab],
  ]
  return (
    <div data-tilt="glow" style={{ position: "relative", overflow: "hidden", isolation: "isolate", borderRadius: "var(--radius-md)", height: "100%" }}>
      <div style={{ background: "var(--surface)", border: "1px solid var(--border-light)", borderRadius: "var(--radius-md)", padding: "24px 24px 22px", height: "100%", display: "flex", flexDirection: "column" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px" }}>
          <span style={{ fontFamily: "var(--font-mono)", fontSize: "var(--text-micro)", letterSpacing: "0.06em", color: "var(--text-secondary)" }}>{c.lot_number}</span>
          <span style={withdrawn
            ? { fontFamily: "var(--font-mono)", fontSize: "var(--text-micro)", color: "#B3261E", background: "rgba(179,38,30,0.06)", border: "1px solid #F1C1BD", borderRadius: "var(--radius-sm)", padding: "4px 8px" }
            : { fontFamily: "var(--font-mono)", fontSize: "var(--text-micro)", color: "var(--success)", background: "rgba(31,122,107,0.08)", border: "1px solid var(--success-border)", borderRadius: "var(--radius-sm)", padding: "4px 8px" }}>
            {withdrawn ? "WITHDRAWN" : "RELEASED"}
          </span>
        </div>
        <div style={{ fontSize: "var(--text-card-title)", fontWeight: "var(--weight-medium)", marginTop: "16px" }}>{c.product_title}</div>
        <div style={{ display: "grid", gap: "0", marginTop: "14px", fontFamily: "var(--font-mono)", fontSize: "var(--text-micro)" }}>
          {rows.map(([k, v, ok], i) => (
            <div key={k} data-m="row" style={i < rows.length - 1 ? ROW : { ...ROW, borderBottom: undefined }}>
              <span style={{ color: "var(--text-secondary)" }}>{k}</span>
              <span style={ok ? { color: "var(--success)" } : undefined}>{v}</span>
            </div>
          ))}
        </div>
        <div style={{ marginTop: "auto", paddingTop: "18px" }}>
          {c.document_url ? (
            <a className="hpl-textlink" href={c.document_url} target="_blank" rel="noopener" style={{ fontSize: "var(--text-small)", fontWeight: "var(--weight-medium)", color: "var(--text-primary)" }}>View certificate →</a>
          ) : (
            <span style={{ fontSize: "var(--text-small)", color: "var(--text-muted)" }}>Document not yet uploaded</span>
          )}
        </div>
      </div>
    </div>
  )
}

/** "NO EXACT MATCH" panel — live markup. */
function NoMatch({ lot, suggestions }: { lot: string; suggestions: Certificate[] }) {
  return (
<div style={{ border: "1px dashed var(--border-accent)", borderRadius: "var(--radius-md)", padding: "clamp(21px,2.8vw,40px) clamp(17px,2.2vw,32px)", textAlign: "center" }}><div style={{ fontFamily: "var(--font-mono)", fontSize: "var(--text-micro)", letterSpacing: "var(--tracking-eyebrow)", color: "var(--text-secondary)" }}>NO EXACT MATCH</div><div style={{ fontSize: "var(--text-subheading)", fontWeight: "var(--weight-light)", letterSpacing: "var(--tracking-heading)", marginTop: "10px" }}>Nothing is published under “{lot}” yet.</div><p style={{ fontSize: "var(--text-small)", lineHeight: "var(--leading-body)", color: "var(--text-secondary)", margin: "12px auto 0", maxWidth: "56ch" }}>You may be looking for one of these:</p><div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "8px", marginTop: "14px" }}>{suggestions.map((c) => (<Link key={c.id} className="hpl-suggestion" style={SUGGESTION_STYLE} href={ROUTES.coaLot(c.lot_number)}>{c.lot_number} · {c.product_title}</Link>))}</div><p style={{ fontSize: "var(--text-small)", lineHeight: "var(--leading-body)", color: "var(--text-secondary)", margin: "16px auto 0", maxWidth: "58ch" }}>{"Capitals, spacing and punctuation don’t matter — "}<span style={{ fontFamily: "var(--font-mono)" }}>rt202602</span>{" finds the same certificate as "}<span style={{ fontFamily: "var(--font-mono)" }}>RT/202602</span>. If your vial’s number still isn’t here, send us a photograph of the label and we’ll tell you what it is.</p><div style={{ marginTop: "20px" }}><Link className="hpl-btn-outline" style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", height: "44px", padding: "0 24px", borderRadius: "var(--radius-pill)", fontSize: "var(--text-small)", fontWeight: "var(--weight-medium)" }} href="/contact">Send us the label</Link></div></div>
  )
}

/** COA library — markup converted from the live /coa-library page (list, match and no-match states). */
export default async function CoaLibrary({ searchParams }: { searchParams: Promise<{ lot?: string }> }) {
  const lot = (await searchParams).lot?.trim() || ""
  const published = (await getCertificates()).filter((c) => c.status !== "pending")
  const key = normaliseLot(lot)
  const matches = lot ? published.filter((c) => c.lot_key === key) : []
  const shown = lot ? matches : published
  const countText = lot
    ? `${matches.length} certificate${matches.length === 1 ? " matches" : "s match"} ${lot}`
    : `${published.length} certificates published`
  return (
    <>
<section style={{ background: "var(--surface-dark)", color: "var(--text-on-dark)", padding: "calc(116px + var(--hpl-maintenance-notice-height)) 24px clamp(37px,5.0vw,72px)" }}><div style={{ maxWidth: "1240px", margin: "0 auto" }}><div style={{ fontFamily: "var(--font-mono)", fontSize: "var(--text-micro)", letterSpacing: "var(--tracking-eyebrow)", color: "var(--text-on-dark-secondary)" }}>VERIFICATION</div><h1 style={{ fontSize: "var(--text-display)", lineHeight: "var(--leading-display)", fontWeight: "var(--weight-light)", letterSpacing: "var(--tracking-display)", margin: "14px 0 0" }}>Look up a lot number.</h1><p style={{ fontSize: "var(--text-lead)", lineHeight: "var(--leading-body)", color: "var(--text-on-dark-secondary)", margin: "14px 0 0", maxWidth: "62ch" }}>Every released lot is independently tested, and its certificate is published here as soon as the result returns. Enter the number printed on your vial — or on the label of a vial you are thinking of buying — and the certificate for that exact batch is returned.</p><form data-no-wipe="true" style={{ display: "flex", flexWrap: "wrap", gap: "10px", marginTop: "32px", maxWidth: "620px" }} action="/coa-library" method="get"><input type="search" placeholder="e.g. RT/202602" aria-label="Lot number" style={{ flex: "1 1 260px", height: "52px", borderRadius: "var(--radius-pill)", border: "1px solid var(--border-dark)", background: "var(--surface-dark-raised)", color: "var(--text-on-dark)", padding: "0 22px", fontFamily: "var(--font-mono)", fontSize: "var(--text-small)" }} name="lot" defaultValue={lot ?? ""} /><button className="hpl-coa-submit" type="submit" style={{ height: "52px", padding: "0 26px", borderRadius: "var(--radius-pill)", border: "1px solid var(--border-dark)", background: "none", color: "var(--text-on-dark)", fontFamily: "var(--font-sans)", fontSize: "var(--text-small)", fontWeight: "var(--weight-medium)", cursor: "pointer" }}>Look up</button>{lot && (<Link className="hpl-coa-submit" style={{ height: "52px", padding: "0 26px", display: "inline-flex", alignItems: "center", borderRadius: "var(--radius-pill)", border: "1px solid var(--border-dark)", color: "var(--text-on-dark)", fontFamily: "var(--font-sans)", fontSize: "var(--text-small)", fontWeight: "var(--weight-medium)" }} href={ROUTES.coaLibrary}>Clear</Link>)}</form><div aria-live="polite" style={{ fontFamily: "var(--font-mono)", fontSize: "var(--text-micro)", color: "var(--text-on-dark-muted)", marginTop: "12px" }}>{countText}</div></div></section><section style={{ position: "relative", zIndex: 2, background: "var(--surface)", borderRadius: "var(--radius-lg) var(--radius-lg) 0 0", marginTop: "-28px", padding: "clamp(37px,5.0vw,72px) 24px clamp(46px,6.1vw,88px)", minHeight: "30vh" }}><div style={{ maxWidth: "1240px", margin: "0 auto" }}>{!lot && (<div style={{ fontFamily: "var(--font-mono)", fontSize: "var(--text-micro)", letterSpacing: "0.08em", color: "var(--text-secondary)", margin: "0 0 18px" }}>Most recent first · all {published.length} listed below</div>)}{lot && matches.length === 0 ? <NoMatch lot={lot} suggestions={published.filter((c) => c.status === "released").slice(0, 4)} /> : (<div data-m="cols3" style={{ display: "grid", gridTemplateColumns: "repeat(3,minmax(0,1fr))", gap: "24px" }}>{shown.map((c) => <CertCard key={c.id} cert={c} />)}</div>)}<p style={{ fontSize: "var(--text-micro)", lineHeight: 1.6, color: "var(--text-muted)", margin: "36px 0 0", paddingTop: "20px", borderTop: "1px solid var(--border-light)", maxWidth: "88ch" }}>{"Purity is measured by reversed-phase HPLC; identity is confirmed by mass spectrometry against the theoretical molecular weight. Certificates are published unedited, including lots that fall below specification and are withdrawn. Capitals, spacing and punctuation do not matter — "}<span style={{ fontFamily: "var(--font-mono)" }}>rt202602</span>{" finds the same certificate as "}<span style={{ fontFamily: "var(--font-mono)" }}>RT/202602</span>.</p></div></section>
    </>
  )
}
