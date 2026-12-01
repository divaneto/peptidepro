import type { ReactNode } from "react"

export type FaqItem = { q: string; a: ReactNode }

/**
 * Port of the live `Faq` (identical on the home and help pages).
 * Native <details>/<summary>, so it needs no client JS and works as a server component.
 */
export function Faq({ items }: { items: FaqItem[] }) {
  return (
    <div style={{ display: "grid", gap: 0 }}>
      {items.map((item) => (
        <details
          key={item.q}
          className="hpl-faq-item"
          style={{ borderBottom: "1px solid var(--border-light)" }}
        >
          <summary
            style={{
              listStyle: "none",
              cursor: "pointer",
              padding: "18px 0",
              display: "flex",
              alignItems: "baseline",
              justifyContent: "space-between",
              gap: 20,
              fontSize: "var(--text-body)",
              fontWeight: "var(--weight-medium)",
            }}
          >
            {item.q}
            <span
              aria-hidden="true"
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: "var(--text-small)",
                color: "var(--text-muted)",
                flex: "none",
              }}
            >
              +
            </span>
          </summary>
          <p
            style={{
              margin: "0 0 20px",
              fontSize: "var(--text-small)",
              lineHeight: "var(--leading-body)",
              color: "var(--text-secondary)",
              maxWidth: "70ch",
            }}
          >
            {item.a}
          </p>
        </details>
      ))}
    </div>
  )
}
