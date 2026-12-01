"use client"

import { useActionState } from "react"
import { subscribe, type NewsletterState } from "@/lib/actions/newsletter"

const initialState: NewsletterState = { status: "idle" }

export type NewsletterFormProps = {
  /** Sent as the hidden "source" field; defaults to "footer". */
  source?: string
}

export function NewsletterForm({ source = "footer" }: NewsletterFormProps) {
  const [state, formAction, pending] = useActionState(subscribe, initialState)
  const message =
    state.message ?? "Get 10% off your first order, plus batch releases and new compound notifications."

  return (
    <div>
      <div
        style={{
          fontFamily: "var(--font-mono)",
          fontSize: "var(--text-micro)",
          letterSpacing: "0.08em",
          color: "var(--brand-hover)",
          marginBottom: 8,
        }}
      >
        JOIN AND GET 10% OFF
      </div>
      <form id="hpl-news" action={formAction} data-no-wipe>
        <input type="hidden" name="source" value={source} />
        <div
          aria-hidden="true"
          style={{ position: "absolute", left: -9999, width: 1, height: 1, overflow: "hidden" }}
        >
          <label htmlFor="hpl-news-company">Company</label>
          <input id="hpl-news-company" type="text" name="company" tabIndex={-1} autoComplete="off" />
        </div>
        <div style={{ position: "relative" }}>
          <input
            type="email"
            name="email"
            required
            aria-label="Email address"
            placeholder="Email address"
            autoComplete="email"
            disabled={pending}
            style={{
              width: "100%",
              height: 46,
              borderRadius: 8,
              border: "1px solid var(--border-dark)",
              background: "var(--surface-dark-raised)",
              color: "var(--text-on-dark)",
              padding: "0 clamp(28px,3.8vw,54px) 0 16px",
              fontSize: "var(--text-small)",
            }}
          />
          <button
            className="hpl-news-btn"
            type="submit"
            disabled={pending}
            aria-label="Join the research list"
            style={{
              position: "absolute",
              right: 5,
              top: 5,
              width: 36,
              height: 36,
              borderRadius: 999,
              border: "none",
              color: "var(--text-primary)",
              cursor: pending ? "wait" : "pointer",
              fontSize: "var(--text-body)",
            }}
          >
            →
          </button>
        </div>
      </form>
      <div
        aria-live="polite"
        style={{
          fontSize: "var(--text-caption)",
          color: state.status === "error" ? "var(--text-on-dark)" : "var(--text-on-dark-secondary)",
          marginTop: 10,
        }}
      >
        {message}
      </div>
    </div>
  )
}

export { NewsletterForm as Newsletter }
