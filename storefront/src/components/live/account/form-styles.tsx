import type { CSSProperties, ReactNode } from "react"
import Link from "next/link"

/** Shared styles/components of the live site's account forms (live module 9151). */

export const labelStyle: CSSProperties = {
  display: "block",
  fontSize: "var(--text-caption)",
  color: "var(--text-secondary)",
  marginBottom: 6,
}

export const inputStyle: CSSProperties = {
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

export const buttonStyle: CSSProperties = {
  width: "100%",
  height: 50,
  border: "none",
  borderRadius: "var(--radius-pill)",
  cursor: "pointer",
  fontSize: "var(--text-small)",
  fontWeight: "var(--weight-medium)",
}

export function BrandLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} style={{ color: "var(--brand)" }}>
      {children}
    </Link>
  )
}

export function FormError({ children }: { children: ReactNode }) {
  return (
    <p
      role="alert"
      style={{
        margin: "0 0 16px",
        padding: "12px 14px",
        borderRadius: "var(--radius-sm)",
        border: "1px solid #b4304a",
        background: "rgba(180,48,74,0.05)",
        fontSize: "var(--text-small)",
        lineHeight: "var(--leading-body)",
        color: "#b4304a",
      }}
    >
      {children}
    </p>
  )
}

export function FormSuccess({ children }: { children: ReactNode }) {
  return (
    <div
      role="status"
      style={{
        padding: "16px 18px",
        borderRadius: "var(--radius-sm)",
        border: "1px solid var(--success-border)",
        background: "rgba(31,122,107,0.05)",
        fontSize: "var(--text-small)",
        lineHeight: "var(--leading-body)",
        color: "var(--text-secondary)",
      }}
    >
      {children}
    </div>
  )
}

/** Page shell shared by the live account pages: tinted band, eyebrow, heading, optional intro, card, footer links. */
export function AccountShell({
  title,
  intro,
  footer,
  children,
}: {
  title: string
  intro?: ReactNode
  footer?: ReactNode
  children: ReactNode
}) {
  return (
    <div style={{ background: "var(--surface-tint)", padding: "116px 24px clamp(46px,6.1vw,88px)", minHeight: "70vh" }}>
      <div style={{ maxWidth: 460, margin: "0 auto" }}>
        <div
          style={{
            fontFamily: "var(--font-mono)",
            fontSize: "var(--text-micro)",
            letterSpacing: "var(--tracking-eyebrow)",
            color: "var(--text-secondary)",
          }}
        >
          ACCOUNT
        </div>
        <h1
          style={{
            fontSize: "var(--text-display)",
            lineHeight: "var(--leading-display)",
            fontWeight: "var(--weight-light)",
            letterSpacing: "var(--tracking-display)",
            margin: "14px 0 0",
          }}
        >
          {title}
        </h1>
        {intro ? (
          <p
            style={{
              fontSize: "var(--text-small)",
              lineHeight: "var(--leading-body)",
              color: "var(--text-secondary)",
              margin: "12px 0 0",
            }}
          >
            {intro}
          </p>
        ) : null}
        <div
          style={{
            marginTop: 28,
            background: "var(--surface)",
            border: "1px solid var(--border-light)",
            borderRadius: "var(--radius-md)",
            padding: "26px 24px",
          }}
        >
          {children}
        </div>
        {footer ? (
          <div
            style={{
              marginTop: 18,
              fontSize: "var(--text-small)",
              color: "var(--text-secondary)",
              textAlign: "center",
            }}
          >
            {footer}
          </div>
        ) : null}
      </div>
    </div>
  )
}
