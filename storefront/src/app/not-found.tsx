import Link from "next/link"

export default function NotFound() {
  return (
    <div className="container" style={{ maxWidth: 720, padding: "80px var(--gutter)" }}>
      <p className="eyebrow">404</p>
      <h1 className="display" style={{ fontSize: 36, margin: "12px 0" }}>That page isn’t here.</h1>
      <p className="lead">It may have moved. Try the catalogue or look up a lot number.</p>
      <div className="row" style={{ marginTop: 24 }}>
        <Link href="/products" className="btn btn-primary">Browse compounds</Link>
        <Link href="/coa-library" className="btn btn-outline">COA library</Link>
      </div>
    </div>
  )
}
