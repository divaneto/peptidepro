import Link from "next/link"
import { CheckCircle, DocIcon, LockIcon, TruckIcon } from "@/components/Icons"
import ProductCard from "@/components/ProductCard"
import { CATEGORIES } from "@/lib/config"
import { byLot, categoryCounts, listCertificates, listProducts } from "@/lib/data"
import { date } from "@/lib/format"
import { FAQ } from "./help/faq"

export const dynamic = "force-dynamic"

export default async function Home() {
  const [products, certs] = await Promise.all([listProducts(), listCertificates()])
  const counts = categoryCounts(products)
  const lots = byLot(certs)
  const released = certs.filter((c) => c.status === "released")
  const featured = products.slice(0, 4)
  const sample = released.find((c) => c.purity) || released[0]

  return (
    <>
      <section className="hero">
        <div className="hero-media" aria-hidden="true" />
        <div className="container">
          <div className="hero-inner">
            <h1 className="display">Research peptides, documented to the lot.</h1>
            <p className="lead">
              Every batch goes to an independent lab for HPLC testing. Each certificate is published against the lot number on
              your vial as the result returns.
            </p>
            <div className="row" style={{ gap: 20 }}>
              <Link href="/products" className="btn btn-primary btn-lg">Shop Compounds →</Link>
              <Link href="/coa-library" className="btn-ghost link-arrow">Verify a COA</Link>
            </div>
          </div>
        </div>
        <div className="trust-strip">
          <div><CheckCircle /> Independent HPLC testing</div>
          <div><DocIcon /> Batch COAs published in full</div>
          <div><TruckIcon /> Tracked dispatch</div>
          <div><LockIcon /> Secure checkout</div>
        </div>
      </section>

      <section className="dark section rounded-bottom" style={{ marginTop: -28, paddingTop: 116 }}>
        <div className="container">
          <div className="spread" style={{ marginBottom: 40 }}>
            <h2 className="heading">Documented to<br />the batch.</h2>
            <p className="small secondary">Certificates are published as each result returns.</p>
            <Link href="/products" className="link-arrow">View all →</Link>
          </div>
          <div className="grid grid-4">
            {featured.map((p) => <ProductCard key={p.id} product={p} certs={lots} />)}
          </div>
          <div className="grid grid-3" style={{ marginTop: 24 }}>
            <div className="stat"><strong>{products.length}</strong><span className="small secondary">compounds available</span></div>
            <div className="stat"><strong>99%+</strong><span className="small secondary">minimum purity specification</span></div>
            <div className="stat"><strong className="mono">Every lot</strong><span className="small secondary">sent for independent HPLC testing</span></div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <p className="eyebrow">How it works</p>
          <h2 className="heading" style={{ marginTop: 8 }}>Three steps.<br />Nothing hidden.</h2>
          <div className="grid grid-3" style={{ marginTop: 48 }}>
            {[
              ["Select a compound", "Class, strength and current lot number listed on every product record."],
              ["Check the batch certificate", "Look up the lot number and read the independent HPLC and MS results before ordering."],
              ["Tracked shipping", "Discreet outer packaging, tracked dispatch, guest checkout available."],
            ].map(([t, d], i) => (
              <div key={t} className="stack">
                <span className="step-num">0{i + 1}</span>
                <h3 className="subheading" style={{ fontSize: 18 }}>{t}</h3>
                <p className="small secondary" style={{ maxWidth: 300 }}>{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section" style={{ background: "var(--surface-sunken)" }}>
        <div className="container split">
          <div className="stack">
            <p className="eyebrow">Verification</p>
            <h2 className="heading">Check the certificate<br />before you buy.</h2>
            <p className="secondary" style={{ maxWidth: 460 }}>
              Each vial is labelled with a lot number. Enter that number in the COA library and the certificate for that exact
              batch is returned — testing laboratory, method, HPLC purity figure and date of analysis. Where a lot is still at the
              laboratory, the product page says so and claims no purity figure for it.
            </p>
            <div><Link href="/coa-library" className="btn btn-primary">Verify a COA</Link></div>
          </div>
          {sample && (
            <div className="cert">
              <div className="spread" style={{ alignItems: "center", marginBottom: 16 }}>
                <div>
                  <div style={{ fontWeight: 500 }}>Certificate of Analysis</div>
                  <div className="caption secondary">{sample.product_title}</div>
                </div>
                <span className="badge">Verified</span>
              </div>
              <dl style={{ margin: 0 }}>
                <div className="cert-row"><dt>Lot number</dt><dd>{sample.lot_number}</dd></div>
                <div className="cert-row"><dt>HPLC purity</dt><dd className="success">{sample.purity ? `${sample.purity}%` : "—"}</dd></div>
                <div className="cert-row"><dt>Method</dt><dd>{sample.method}</dd></div>
                <div className="cert-row"><dt>Testing lab</dt><dd>{sample.lab}</dd></div>
                <div className="cert-row"><dt>Date of analysis</dt><dd>{date(sample.issued_at)}</dd></div>
              </dl>
              <Link href={`/coa-library?lot=${encodeURIComponent(sample.lot_number)}`} className="link-arrow" style={{ display: "inline-block", marginTop: 16, color: "var(--brand)" }}>
                Open this certificate →
              </Link>
            </div>
          )}
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="spread" style={{ marginBottom: 32 }}>
            <h2 className="heading">Browse by category</h2>
            <Link href="/products" className="link-arrow">View all compounds →</Link>
          </div>
          <div className="grid grid-4">
            {CATEGORIES.map((c) => (
              <Link key={c.handle} href={`/products?category=${c.handle}`} className="stack">
                <div className="card vial-frame" style={{ aspectRatio: "4/3" }}><span className="eyebrow">{c.name}</span></div>
                <div className="spread" style={{ alignItems: "center" }}>
                  <span style={{ fontWeight: 500 }}>{c.name}</span>
                  <span className="mono caption secondary">{counts[c.handle] ?? ""}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {released.length > 0 && (
        <section className="section-sm">
          <div className="container">
            <div className="spread" style={{ marginBottom: 24 }}>
              <h2 className="heading">Recent batch releases</h2>
              <Link href="/coa-library" className="link-arrow">COA library →</Link>
            </div>
            <div className="table-scroll">
              <table className="table">
                <tbody>
                  {released.slice(0, 5).map((c) => (
                    <tr key={c.id}>
                      <td style={{ fontWeight: 500 }}><Link href={`/coa-library?lot=${encodeURIComponent(c.lot_number)}`}>{c.product_title}</Link></td>
                      <td className="mono caption secondary">{c.lot_number}</td>
                      <td className="mono caption success">{c.purity ? `${c.purity}%` : "—"}</td>
                      <td className="mono caption secondary" style={{ textAlign: "right" }}>{date(c.issued_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      <section className="section">
        <div className="container" style={{ maxWidth: 820 }}>
          <p className="eyebrow">Questions</p>
          <h2 className="heading" style={{ marginTop: 8, marginBottom: 24 }}>Before you order.</h2>
          <div className="faq">
            {FAQ.slice(0, 6).map(([q, a]) => (
              <details key={q}><summary>{q}</summary><p>{a}</p></details>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
