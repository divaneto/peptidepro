"use client"

import Link from "next/link"

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="container" style={{ maxWidth: 720, padding: "80px var(--gutter)" }}>
      <p className="eyebrow">Temporarily unavailable</p>
      <h1 className="display" style={{ fontSize: 36, margin: "12px 0" }}>Something went wrong on our side.</h1>
      <p className="lead">Please try again in a moment. If it keeps happening, email lab@hplpeptides.ie.</p>
      <div className="row" style={{ marginTop: 24 }}>
        <button className="btn btn-primary" onClick={reset}>Try again</button>
        <Link href="/coa-library" className="btn btn-outline">COA library</Link>
      </div>
    </div>
  )
}
