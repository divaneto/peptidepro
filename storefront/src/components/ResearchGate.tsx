"use client"

import { useEffect, useState } from "react"
import { SHOP } from "@/lib/config"

const KEY = "hpl_research_access_v1"

/** Site-entry declaration, matching the live site's "Researcher verification" dialog. */
export default function ResearchGate() {
  const [show, setShow] = useState(false)
  const [age, setAge] = useState(false)
  const [research, setResearch] = useState(false)

  useEffect(() => {
    try {
      if (localStorage.getItem(KEY) !== "1") setShow(true)
    } catch {
      setShow(true)
    }
  }, [])

  useEffect(() => {
    document.body.style.overflow = show ? "hidden" : ""
  }, [show])

  if (!show) return null

  const enter = () => {
    try { localStorage.setItem(KEY, "1") } catch {}
    setShow(false)
  }

  return (
    <div className="gate" role="dialog" aria-modal="true" aria-labelledby="gate-title">
      <div className="gate-card">
        <p className="eyebrow" style={{ color: "var(--brand)" }}>Research access</p>
        <h2 id="gate-title" className="heading" style={{ marginTop: 8 }}>Researcher verification</h2>
        <p className="secondary" style={{ marginTop: 8 }}>Please confirm both statements to enter the site.</p>
        <label className="check" style={{ marginTop: 20 }}>
          <input type="checkbox" checked={age} onChange={(e) => setAge(e.target.checked)} />
          <span>I am at least <strong>{SHOP.minimumAge} years of age</strong></span>
        </label>
        <label className="check">
          <input type="checkbox" checked={research} onChange={(e) => setResearch(e.target.checked)} />
          <span>
            <strong>I am purchasing for laboratory research use only.</strong> I confirm I am a qualified researcher or an
            institution buying these materials for in-vitro study. I understand they are not medicines or dietary supplements,
            and are not for human or veterinary use, ingestion or administration of any kind.
          </span>
        </label>
        <button className="btn btn-primary btn-block btn-lg" style={{ marginTop: 20 }} disabled={!age || !research} onClick={enter}>
          Enter site →
        </button>
        <a className="caption secondary" style={{ display: "inline-block", marginTop: 12 }} href="https://www.google.com">
          I don’t meet these requirements
        </a>
      </div>
    </div>
  )
}
