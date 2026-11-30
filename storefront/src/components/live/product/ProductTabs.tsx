"use client"

import { useState } from "react"
import Link from "next/link"
import { ROUTES } from "@/lib/routes"
import type { ProductTabsProps } from "./types"

type TabId = "about" | "qa" | "research" | "terms"

/** Port of the live `ProductTabs` (module 2029). */
export function ProductTabs({
  description,
  spec,
  coa,
  lotNumber,
  coaHref,
  research,
  terms,
  imageUrl,
}: ProductTabsProps) {
  const [tab, setTab] = useState<TabId>("about")
  const tabs: [TabId, string][] = [
    ["about", "About"],
    ["qa", "Quality assurance"],
    ...(research.length > 0 ? ([["research", "Research"]] as [TabId, string][]) : []),
    ["terms", "Terms of sale"],
  ]

  return (
    <>
      <div
        role="tablist"
        data-m="tabs"
        style={{
          marginTop: 56,
          borderBottom: "1px solid var(--border-light)",
          display: "flex",
          gap: 26,
        }}
      >
        {tabs.map(([id, label]) => (
          <button
            key={id}
            className="hpl-tab"
            type="button"
            role="tab"
            id={`hpl-tab-${id}`}
            aria-controls={`hpl-panel-${id}`}
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            style={{
              background: "none",
              border: "none",
              padding: "0 0 12px",
              cursor: "pointer",
              fontFamily: "var(--font-sans)",
              fontSize: "var(--text-body)",
              marginBottom: -1,
            }}
          >
            {label}
          </button>
        ))}
      </div>

      <div
        className="hpl-panel-tab"
        role="tabpanel"
        id="hpl-panel-about"
        aria-labelledby="hpl-tab-about"
        hidden={tab !== "about"}
        style={{ paddingTop: 24 }}
      >
        {description ? (
          typeof description === "string" ? (
            <div
              className="hpl-prose"
              style={{ maxWidth: "62ch" }}
              dangerouslySetInnerHTML={{ __html: description }}
            />
          ) : (
            <div className="hpl-prose" style={{ maxWidth: "62ch" }}>
              {description}
            </div>
          )
        ) : null}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr auto",
            gap: 28,
            alignItems: "start",
            marginTop: 22,
          }}
        >
          <div
            style={{
              display: "grid",
              gap: 0,
              fontFamily: "var(--font-mono)",
              fontSize: "var(--text-caption)",
            }}
          >
            {spec.map((row) => (
              <div
                key={row.k}
                data-m="row"
                style={{
                  display: "grid",
                  gridTemplateColumns: "132px 1fr",
                  gap: 12,
                  padding: "9px 0",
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
              width: 176,
              height: 176,
              flex: "none",
              borderRadius: "var(--radius-md)",
              background: "var(--surface-sunken)",
              backgroundImage: imageUrl ? `url(${imageUrl})` : undefined,
              backgroundSize: "cover",
              backgroundPosition: "50% 50%",
              border: "1px solid var(--border-light)",
              display: "grid",
              placeItems: "center",
              textAlign: "center",
              padding: 12,
              fontFamily: "var(--font-mono)",
              fontSize: "var(--text-micro)",
              color: "var(--text-secondary)",
            }}
          />
        </div>
      </div>

      <div
        className="hpl-panel-tab"
        role="tabpanel"
        id="hpl-panel-qa"
        aria-labelledby="hpl-tab-qa"
        hidden={tab !== "qa"}
        style={{ paddingTop: 24 }}
      >
        {coa ? (
          <>
            <p
              style={{
                fontSize: "var(--text-body)",
                lineHeight: "var(--leading-body)",
                color: "var(--text-secondary)",
                margin: 0,
                maxWidth: "62ch",
              }}
            >
              Every lot is sent for independent testing before release. The certificate below belongs to the exact lot currently shipping — check the number printed on your vial against it.
            </p>
            <div
              style={{
                marginTop: 20,
                border: "1px solid var(--border-light)",
                borderRadius: "var(--radius-md)",
                padding: 22,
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
                <span
                  style={{
                    fontFamily: "var(--font-mono)",
                    fontSize: "var(--text-micro)",
                    letterSpacing: "0.06em",
                    color: "var(--text-secondary)",
                  }}
                >
                  {"LOT "}
                  {lotNumber}
                </span>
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
              </div>
              <div
                data-m="cols2"
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(2,minmax(0,1fr))",
                  gap: "0 28px",
                  marginTop: 16,
                  fontFamily: "var(--font-mono)",
                  fontSize: "var(--text-caption)",
                }}
              >
                {coa.map((row) => (
                  <div
                    key={row.k}
                    data-m="row"
                    style={{
                      display: "grid",
                      gridTemplateColumns: "110px 1fr",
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
              {coaHref ? (
                <div style={{ marginTop: 20 }}>
                  <Link
                    className="hpl-textlink"
                    href={coaHref}
                    style={{
                      fontSize: "var(--text-small)",
                      fontWeight: "var(--weight-medium)",
                      color: "var(--text-primary)",
                    }}
                  >
                    View certificate →
                  </Link>
                </div>
              ) : null}
            </div>
            <p
              style={{
                fontSize: "var(--text-micro)",
                lineHeight: 1.55,
                color: "var(--text-muted)",
                margin: "14px 0 0",
                maxWidth: "70ch",
              }}
            >
              Purity is measured by reversed-phase HPLC; identity is confirmed by mass spectrometry against the theoretical molecular weight. Certificates are published unedited, including lots that fall below specification and are withdrawn.
            </p>
          </>
        ) : (
          <>
            <p
              style={{
                fontSize: "var(--text-body)",
                lineHeight: "var(--leading-body)",
                color: "var(--text-secondary)",
                margin: 0,
                maxWidth: "62ch",
              }}
            >
              Every lot is tested by an independent laboratory before release. No certificate has been published for the lot currently shipping.
            </p>
            <div
              style={{
                marginTop: 20,
                border: "1px dashed var(--border-accent)",
                borderRadius: "var(--radius-md)",
                padding: 22,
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
                <span
                  style={{
                    fontFamily: "var(--font-mono)",
                    fontSize: "var(--text-micro)",
                    letterSpacing: "0.06em",
                    color: "var(--text-secondary)",
                  }}
                >
                  CERTIFICATE PENDING
                </span>
              </div>
              <p
                style={{
                  fontSize: "var(--text-small)",
                  lineHeight: "var(--leading-body)",
                  color: "var(--text-secondary)",
                  margin: "12px 0 0",
                  maxWidth: "56ch",
                }}
              >
                No purity figure is claimed for this lot until the laboratory returns. Once it does, the certificate is published in the COA library against its lot number.
              </p>
              <div style={{ marginTop: 16 }}>
                <Link
                  className="hpl-textlink"
                  href={ROUTES.coaLibrary}
                  style={{
                    fontSize: "var(--text-small)",
                    fontWeight: "var(--weight-medium)",
                    color: "var(--text-primary)",
                  }}
                >
                  Browse the COA library →
                </Link>
              </div>
            </div>
          </>
        )}
      </div>

      {research.length > 0 ? (
        <div
          className="hpl-panel-tab"
          role="tabpanel"
          id="hpl-panel-research"
          aria-labelledby="hpl-tab-research"
          hidden={tab !== "research"}
          style={{ paddingTop: 24 }}
        >
          <p
            style={{
              fontSize: "var(--text-body)",
              lineHeight: "var(--leading-body)",
              color: "var(--text-secondary)",
              margin: 0,
              maxWidth: "62ch",
            }}
          >
            Reference material only. Any listing here exists so researchers can locate primary literature; its presence is not a claim of any effect, and HPL makes no representation as to outcomes.
          </p>
          <ol
            style={{
              margin: "20px 0 0",
              padding: 0,
              listStyle: "none",
              display: "grid",
              gap: 0,
            }}
          >
            {research.map((ref, i) => (
              <li
                key={ref.text + i}
                style={{
                  display: "grid",
                  gridTemplateColumns: "28px minmax(0,1fr)",
                  gap: 12,
                  padding: "14px 0",
                  borderBottom: "1px solid var(--border-light)",
                  fontSize: "var(--text-small)",
                  lineHeight: "var(--leading-body)",
                }}
              >
                <span
                  aria-hidden="true"
                  style={{
                    fontFamily: "var(--font-mono)",
                    fontSize: "var(--text-micro)",
                    color: "var(--text-muted)",
                    paddingTop: 3,
                  }}
                >
                  {"["}
                  {i + 1}
                  {"]"}
                </span>
                <span style={{ color: "var(--text-secondary)" }}>
                  {ref.text}
                  {ref.url ? (
                    <a
                      className="hpl-textlink"
                      href={ref.url}
                      target="_blank"
                      rel="noopener nofollow"
                      style={{
                        display: "inline-block",
                        marginLeft: 6,
                        fontFamily: "var(--font-mono)",
                        fontSize: "var(--text-micro)",
                        color: "var(--brand)",
                      }}
                    >
                      {"Open →"}
                    </a>
                  ) : null}
                </span>
              </li>
            ))}
          </ol>
        </div>
      ) : null}

      <div
        className="hpl-panel-tab"
        role="tabpanel"
        id="hpl-panel-terms"
        aria-labelledby="hpl-tab-terms"
        hidden={tab !== "terms"}
        style={{ paddingTop: 24 }}
      >
        <div style={{ display: "grid", gap: 0 }}>
          {terms.map((row) => (
            <div
              key={row.k}
              style={{
                padding: "16px 0",
                borderBottom: "1px solid var(--border-light)",
              }}
            >
              <div
                style={{
                  fontSize: "var(--text-small)",
                  fontWeight: "var(--weight-medium)",
                }}
              >
                {row.k}
              </div>
              <div
                style={{
                  fontSize: "var(--text-small)",
                  lineHeight: "var(--leading-body)",
                  color: "var(--text-secondary)",
                  marginTop: 6,
                  maxWidth: "64ch",
                }}
              >
                {row.v}
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  )
}

export default ProductTabs
