"use client"

import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react"
import { RESEARCH_DETAIL, RESEARCH_STATEMENT } from "@/lib/routes"

import { RESEARCHER_COOKIE } from "@/lib/routes"
export { RESEARCHER_COOKIE }

export type ResearcherVerificationProps = {
  /** true when the request already carries the `hpl_researcher_verified=1` cookie. */
  initiallyVerified: boolean
}

/** Site-entry "Researcher verification" dialog (live bundle module 512). */
export function ResearcherVerification({ initiallyVerified }: ResearcherVerificationProps) {
  const [mounted, setMounted] = useState(!initiallyVerified)
  const [open, setOpen] = useState(!initiallyVerified)
  const [ageOk, setAgeOk] = useState(false)
  const [researchOk, setResearchOk] = useState(false)
  const firstInputRef = useRef<HTMLInputElement>(null)
  const dialogRef = useRef<HTMLElement>(null)

  useEffect(() => {
    if (!mounted) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    document.body.classList.add("hpl-research-locked")
    firstInputRef.current?.focus()
    return () => {
      document.body.style.overflow = prevOverflow
      document.body.classList.remove("hpl-research-locked")
    }
  }, [mounted])

  if (!mounted) return null

  const canEnter = ageOk && researchOk

  function onKeyDown(e: KeyboardEvent<HTMLElement>) {
    if (e.key !== "Tab" || !dialogRef.current) return
    const focusable = Array.from(
      dialogRef.current.querySelectorAll<HTMLElement>(
        'button:not([disabled]), input:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
      ),
    )
    if (focusable.length === 0) return
    const first = focusable[0]
    const last = focusable[focusable.length - 1]
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault()
      last.focus()
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault()
      first.focus()
    }
  }

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!canEnter) return
    const secure = window.location.protocol === "https:" ? "; Secure" : ""
    document.cookie = `${RESEARCHER_COOKIE}=1; Max-Age=${31536000}; Path=/; SameSite=Lax${secure}`
    setOpen(false)
    window.setTimeout(() => setMounted(false), 280)
  }

  return (
    <div className={`hpl-research-gate${open ? " is-open" : ""}`} data-researcher-verification={true}>
      <div className="hpl-research-scrim" aria-hidden="true" />
      <section
        ref={dialogRef}
        className="hpl-research-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="hpl-research-title"
        aria-describedby="hpl-research-intro hpl-research-note"
        onKeyDown={onKeyDown}
      >
        <div className="hpl-research-eyebrow">
          <span aria-hidden="true" />
          RESEARCH ACCESS
        </div>
        <h2 id="hpl-research-title">Researcher verification</h2>
        <p id="hpl-research-intro" className="hpl-research-intro">
          Please confirm both statements to enter the site.
        </p>
        <form onSubmit={onSubmit}>
          <fieldset>
            <legend className="hpl-sr-only">Researcher requirements</legend>
            <label className="hpl-research-choice">
              <input
                ref={firstInputRef}
                type="checkbox"
                checked={ageOk}
                onChange={(e) => setAgeOk(e.target.checked)}
              />
              <span>
                I am at least <strong>21 years of age</strong>.
              </span>
            </label>
            <label className="hpl-research-choice">
              <input
                type="checkbox"
                checked={researchOk}
                onChange={(e) => setResearchOk(e.target.checked)}
              />
              <span>
                <strong>{RESEARCH_STATEMENT}</strong> {RESEARCH_DETAIL}
              </span>
            </label>
          </fieldset>
          <button className="hpl-btn-primary hpl-research-enter" type="submit" disabled={!canEnter}>
            Enter site
            <span aria-hidden="true">→</span>
          </button>
          <button
            className="hpl-research-exit"
            type="button"
            onClick={() => window.location.replace("https://www.google.com/")}
          >
            I don’t meet these requirements
          </button>
        </form>
        <p id="hpl-research-note" className="hpl-research-note">
          For laboratory research use only. Products are not medicines or dietary supplements and are
          not for human or veterinary use, ingestion, or administration of any kind.
        </p>
      </section>
    </div>
  )
}

export default ResearcherVerification
