"use client"

import { useState, type CSSProperties } from "react"
import type { KV, ShotPanelProps } from "./types"

type Shot =
  | { kind: "image"; label: string; short: string; url: string }
  | { kind: "placeholder"; label: string; short: string }
  | { kind: "coa"; label: string; short: string }

/** Port of the live `ShotPanel` (module 9678). */
export function ShotPanel({
  productName,
  imageUrl,
  galleryUrls,
  coa,
  lotNumber,
  coaFileUrl,
  testingLab,
}: ShotPanelProps) {
  const shots: Shot[] = [
    imageUrl
      ? { kind: "image", label: "Product", short: "VIAL", url: imageUrl }
      : { kind: "placeholder", label: "Product", short: "VIAL" },
    { kind: "coa", label: "Certificate of analysis", short: "COA" },
    ...galleryUrls.map(
      (url, i): Shot => ({ kind: "image", label: `Detail ${i + 1}`, short: "DTL", url }),
    ),
  ]
  const [active, setActive] = useState(0)

  return (
    <div
      data-m="shotpanel"
      className="hpl-shotpanel"
      style={{ minWidth: 0, background: "var(--surface-sunken)", overflow: "hidden" }}
    >
      {shots.map((shot, i) => {
        const look: CSSProperties =
          shot.kind === "image"
            ? {
                backgroundImage: `url(${shot.url})`,
                backgroundSize: "cover",
                backgroundPosition: "50% 42%",
              }
            : {
                display: "grid",
                placeItems: "center",
                padding: "clamp(33px,4.4vw,64px) clamp(25px,3.3vw,48px)",
                background: "var(--surface-sunken)",
              }
        return (
          <div
            key={shot.label}
            className="hpl-shot"
            data-shot={i}
            style={{
              position: "absolute",
              inset: 0,
              opacity: active === i ? 1 : 0,
              pointerEvents: active === i ? "auto" : "none",
              transition: "opacity 520ms var(--ease-physical)",
              ...look,
            }}
          >
            {shot.kind === "coa" ? (
              <CoaCard
                productName={productName}
                coa={coa}
                lotNumber={lotNumber}
                coaFileUrl={coaFileUrl}
                testingLab={testingLab}
              />
            ) : shot.kind === "placeholder" ? (
              <span
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: "var(--text-caption)",
                  color: "var(--text-secondary)",
                }}
              >
                No image yet
              </span>
            ) : null}
          </div>
        )
      })}
      <div
        style={{
          position: "absolute",
          top: 116,
          right: 24,
          display: "flex",
          flexDirection: "column",
          gap: 10,
          zIndex: 2,
        }}
      >
        {shots.map((shot, i) => (
          <button
            key={shot.label}
            className="hpl-thumb"
            type="button"
            aria-label={shot.label}
            aria-pressed={active === i}
            onClick={() => setActive(i)}
            style={{
              width: 64,
              height: 64,
              padding: 0,
              borderRadius: "var(--radius-sm)",
              cursor: "pointer",
              background: "var(--surface)",
              overflow: "hidden",
              transition: "border-color var(--duration-standard) var(--ease-standard)",
            }}
          >
            <span
              style={{
                display: "grid",
                placeItems: "center",
                width: "100%",
                height: "100%",
                backgroundImage: shot.kind === "image" ? `url(${shot.url})` : undefined,
                backgroundSize: "cover",
                backgroundPosition: "center",
                fontFamily: "var(--font-mono)",
                fontSize: 9,
                color: "var(--text-secondary)",
              }}
            >
              {shot.kind === "image" ? "" : shot.short}
            </span>
          </button>
        ))}
      </div>
    </div>
  )
}

function CoaCard({
  productName,
  coa,
  lotNumber,
  coaFileUrl,
  testingLab,
}: {
  productName: string
  coa: KV[] | null
  lotNumber: string | null
  coaFileUrl: string | null
  testingLab: string | null
}) {
  return (
    <div
      style={{
        width: "100%",
        maxWidth: 460,
        background: "var(--surface)",
        border: "1px solid var(--border-light)",
        borderRadius: "var(--radius-md)",
        padding: "clamp(17px,2.2vw,32px) clamp(18px,2.4vw,34px) clamp(16px,2.1vw,30px)",
        boxShadow: "0 40px 90px -50px rgba(23,16,43,0.5)",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 16,
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/img/logo-lockup.webp"
          alt="HPL Peptides"
          width={240}
          height={105}
          style={{ height: 22, width: "auto", display: "block" }}
        />
        {coa ? (
          <span
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: "var(--text-micro)",
              color: "var(--success)",
              background: "rgba(31,122,107,0.08)",
              border: "1px solid var(--success-border)",
              borderRadius: "var(--radius-sm)",
              padding: "4px 8px",
            }}
          >
            RELEASED
          </span>
        ) : null}
      </div>
      <div
        style={{
          marginTop: 26,
          fontFamily: "var(--font-mono)",
          fontSize: "var(--text-micro)",
          letterSpacing: "var(--tracking-eyebrow)",
          color: "var(--text-secondary)",
        }}
      >
        CERTIFICATE OF ANALYSIS
      </div>
      <div
        style={{
          fontSize: "var(--text-subheading)",
          fontWeight: "var(--weight-light)",
          letterSpacing: "var(--tracking-heading)",
          marginTop: 6,
        }}
      >
        {productName}
      </div>
      {coa ? (
        <>
          <div
            style={{
              display: "grid",
              gap: 0,
              marginTop: 20,
              fontFamily: "var(--font-mono)",
              fontSize: "var(--text-micro)",
            }}
          >
            {coa.map((row) => (
              <div
                key={row.k}
                data-m="row"
                style={{
                  display: "grid",
                  gridTemplateColumns: "104px 1fr",
                  gap: 10,
                  padding: "8px 0",
                  borderBottom: "1px solid var(--border-light)",
                }}
              >
                <span style={{ color: "var(--text-secondary)" }}>{row.k}</span>
                <span>{row.v}</span>
              </div>
            ))}
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "flex-end",
              justifyContent: "space-between",
              gap: 20,
              marginTop: 22,
            }}
          >
            <div
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: "var(--text-micro)",
                lineHeight: 1.6,
                color: "var(--text-muted)",
              }}
            >
              {"LOT "}
              {lotNumber}
              <br />
              {(testingLab ?? "").toUpperCase()}
            </div>
          </div>
          {coaFileUrl ? (
            <div style={{ marginTop: 18 }}>
              <a
                className="hpl-textlink"
                href={coaFileUrl}
                target="_blank"
                rel="noopener"
                style={{
                  fontSize: "var(--text-small)",
                  fontWeight: "var(--weight-medium)",
                  color: "var(--brand)",
                }}
              >
                Open the certificate →
              </a>
            </div>
          ) : null}
        </>
      ) : (
        <p
          style={{
            fontSize: "var(--text-small)",
            lineHeight: "var(--leading-body)",
            color: "var(--text-secondary)",
            margin: "20px 0 0",
          }}
        >
          No certificate has been issued for this lot yet. No purity figure is claimed until the laboratory returns.
        </p>
      )}
    </div>
  )
}

export default ShotPanel
