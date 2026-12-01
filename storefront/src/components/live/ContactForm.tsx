"use client"

import { useActionState, type CSSProperties } from "react"
import { submitContact, type ContactFormState } from "@/lib/actions/contact"

const TOPICS = ["An order", "A certificate or lot number", "A compound or specification", "Something else"]
const initial: ContactFormState = { status: "idle" }

const labelStyle: CSSProperties = {
  display: "block",
  fontSize: "var(--text-caption)",
  color: "var(--text-secondary)",
  marginBottom: 6,
}

const inputStyle: CSSProperties = {
  width: "100%",
  height: 48,
  borderRadius: "var(--radius-sm)",
  border: "1px solid var(--border-light)",
  background: "var(--surface)",
  color: "var(--text-primary)",
  padding: "0 14px",
  fontFamily: "var(--font-sans)",
  fontSize: "var(--text-small)",
}

export function ContactForm() {
  const [state, action, pending] = useActionState(submitContact, initial)

  if (state.status === "success") {
    return (
      <div
        role="status"
        style={{
          border: "1px solid var(--success-border)",
          background: "rgba(31,122,107,0.05)",
          borderRadius: "var(--radius-md)",
          padding: "24px 26px",
        }}
      >
        <div
          style={{
            fontFamily: "var(--font-mono)",
            fontSize: "var(--text-micro)",
            letterSpacing: "0.08em",
            color: "var(--success)",
          }}
        >
          MESSAGE SENT
        </div>
        <p
          style={{
            fontSize: "var(--text-body)",
            lineHeight: "var(--leading-body)",
            color: "var(--text-secondary)",
            margin: "10px 0 0",
          }}
        >
          {state.message}
        </p>
      </div>
    )
  }

  const value = (k: string) => state.values?.[k] ?? ""

  return (
    <form action={action} style={{ display: "grid", gap: 16 }}>
      <div aria-hidden="true" style={{ position: "absolute", left: -9999, width: 1, height: 1, overflow: "hidden" }}>
        <label htmlFor="hpl-contact-company">Company</label>
        <input id="hpl-contact-company" type="text" name="company" tabIndex={-1} autoComplete="off" />
      </div>
      {state.status === "error" ? (
        <p role="alert" style={{ margin: 0, fontSize: "var(--text-small)", color: "#b4304a" }}>
          {state.message}
        </p>
      ) : null}
      <Field label="Your name" name="name" required defaultValue={value("name")} autoComplete="name" />
      <Field
        label="Email address"
        name="email"
        type="email"
        required
        defaultValue={value("email")}
        autoComplete="email"
      />
      <div>
        <label style={labelStyle} htmlFor="topic">
          What is it about?
        </label>
        <select id="topic" name="topic" defaultValue={value("topic")} style={inputStyle}>
          <option value="">Choose one</option>
          {TOPICS.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </div>
      <Field
        label="Order number"
        name="orderNumber"
        optional
        defaultValue={value("orderNumber")}
        hint="If your message is about an existing order."
      />
      <div>
        <label style={labelStyle} htmlFor="message">
          Message
        </label>
        <textarea
          id="message"
          name="message"
          rows={6}
          required
          defaultValue={value("message")}
          style={{ ...inputStyle, height: "auto", padding: "12px 14px", lineHeight: 1.6 }}
        />
      </div>
      <div>
        <button
          className="hpl-btn-primary"
          type="submit"
          disabled={pending}
          style={{
            height: 52,
            padding: "0 28px",
            border: "none",
            borderRadius: "var(--radius-pill)",
            cursor: pending ? "wait" : "pointer",
            fontSize: "var(--text-small)",
            fontWeight: "var(--weight-medium)",
          }}
        >
          {pending ? "Sending…" : "Send message"}
        </button>
      </div>
    </form>
  )
}

function Field({
  label,
  name,
  type = "text",
  required,
  optional,
  defaultValue,
  autoComplete,
  hint,
}: {
  label: string
  name: string
  type?: string
  required?: boolean
  optional?: boolean
  defaultValue?: string
  autoComplete?: string
  hint?: string
}) {
  return (
    <div>
      <label style={labelStyle} htmlFor={name}>
        {label}
        {optional ? <span style={{ color: "var(--text-muted)" }}> (optional)</span> : null}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        required={required}
        defaultValue={defaultValue}
        autoComplete={autoComplete}
        style={inputStyle}
      />
      {hint ? (
        <span style={{ display: "block", marginTop: 6, fontSize: "var(--text-micro)", color: "var(--text-muted)" }}>
          {hint}
        </span>
      ) : null}
    </div>
  )
}
