"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react"
import { ROUTES } from "@/lib/routes"
import {
  ICON_BTN_STYLE,
  NAV_LINK_STYLE,
  PANEL_STYLE,
  looksLikeLot,
  type NavArticle,
  type NavProduct,
} from "./nav-helpers"

export type { NavArticle, NavProduct } from "./nav-helpers"

export type SiteNavProps = {
  /** Header is fixed and always solid (live passes true on every site page). */
  alwaysSolid: boolean
  /** Products shown in the "Products" mega-menu and the drawer's "IN STOCK NOW" list. */
  products: NavProduct[]
  /** Featured guides shown in the "Learn" mega-menu. */
  articles: NavArticle[]
  /** Basket item count. */
  cartCount: number
  /** Known lot numbers, normalised as in `looksLikeLot` (lowercase, [^a-z0-9] stripped, o→0, i/l→1, s→5, b→8). */
  lotKeys: string[]
  /** Number shown as "<n> IN STOCK" in the mobile drawer. */
  productCount: number
}

type MenuKey = "shop" | "learn"

export function SiteNav({
  alwaysSolid,
  products,
  articles,
  cartCount,
  lotKeys,
  productCount,
}: SiteNavProps) {
  const router = useRouter()
  const [solid, setSolid] = useState(alwaysSolid)
  const [openMenu, setOpenMenu] = useState<MenuKey | null>(null)
  const [searchOpen, setSearchOpen] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [drawerRendered, setDrawerRendered] = useState(false)
  const closeTimer = useRef<number | null>(null)
  const searchFormRef = useRef<HTMLFormElement>(null)
  const searchInputRef = useRef<HTMLInputElement>(null)
  const searchBtnRef = useRef<HTMLButtonElement>(null)

  // Header turns solid after 80px of scroll unless it is always solid.
  useEffect(() => {
    if (alwaysSolid) return
    const onScroll = () => setSolid(window.scrollY > 80)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [alwaysSolid])

  const openNow = useCallback((key: MenuKey) => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current)
    setOpenMenu(key)
  }, [])

  const closeSoon = useCallback(() => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current)
    closeTimer.current = window.setTimeout(() => setOpenMenu(null), 180)
  }, [])

  useEffect(
    () => () => {
      if (closeTimer.current) window.clearTimeout(closeTimer.current)
    },
    [],
  )

  // Keep the drawer rendered for 400ms after closing so its exit transition plays.
  useEffect(() => {
    if (drawerOpen) {
      setDrawerRendered(true)
      return
    }
    const t = window.setTimeout(() => setDrawerRendered(false), 400)
    return () => window.clearTimeout(t)
  }, [drawerOpen])

  // Lock page scroll while the drawer is open.
  useEffect(() => {
    if (!drawerOpen) return
    const { body } = document
    const prev = body.style.overflow
    body.style.overflow = "hidden"
    return () => {
      body.style.overflow = prev
    }
  }, [drawerOpen])

  // Escape closes menus/drawer/search; clicking outside the search form collapses it.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return
      setOpenMenu(null)
      setDrawerOpen(false)
      if (searchOpen) {
        setSearchOpen(false)
        searchBtnRef.current?.focus()
      }
    }
    const onClick = (e: MouseEvent) => {
      if (!searchOpen) return
      if (searchFormRef.current?.contains(e.target as Node | null)) return
      setSearchOpen(false)
    }
    document.addEventListener("keydown", onKey)
    document.addEventListener("click", onClick)
    return () => {
      document.removeEventListener("keydown", onKey)
      document.removeEventListener("click", onClick)
    }
  }, [searchOpen])

  useEffect(() => {
    if (searchOpen) searchInputRef.current?.focus()
  }, [searchOpen])

  const onSearch = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const raw = new FormData(e.currentTarget).get("q")
    const q = String(raw ?? "").trim()
    if (!q) return
    router.push(looksLikeLot(q, lotKeys) ? ROUTES.coaLot(q) : ROUTES.search(q))
    setSearchOpen(false)
    setDrawerOpen(false)
  }

  const drawerLinks = [
    { label: "Products", href: ROUTES.products, meta: `${productCount} IN STOCK` },
    { label: "COA library", href: ROUTES.coaLibrary, meta: "VERIFY" },
    { label: "Learn", href: ROUTES.learn, meta: "GUIDES" },
    { label: "Basket", href: ROUTES.cart, meta: String(cartCount) },
    { label: "Account", href: ROUTES.account, meta: "" },
    { label: "Help", href: ROUTES.help, meta: "" },
    { label: "Contact", href: ROUTES.contact, meta: "" },
  ]

  return (
    <>
      <header
        className="hpl-header"
        data-solid={solid ? "true" : "false"}
        data-always-solid={alwaysSolid ? "true" : "false"}
        style={{
          position: alwaysSolid ? "fixed" : "sticky",
          top: "var(--hpl-top-stack-height)",
          left: 0,
          right: 0,
          transition: "top 240ms cubic-bezier(0.45,0,0.25,1)",
          zIndex: 60,
          padding: "8px 16px 0",
          marginBottom: alwaysSolid ? 0 : -70,
        }}
      >
        <div
          className="hpl-pill"
          style={{
            maxWidth: 1240,
            margin: "0 auto",
            padding: "0 12px 0 24px",
            height: 58,
            display: "flex",
            alignItems: "center",
            gap: "clamp(12px,3vw,40px)",
            borderRadius: 999,
            transition:
              "background 240ms cubic-bezier(0.45,0,0.25,1),box-shadow 240ms cubic-bezier(0.45,0,0.25,1),border-color 240ms cubic-bezier(0.45,0,0.25,1)",
          }}
        >
          <Link
            href={ROUTES.home}
            style={{ display: "flex", alignItems: "center", flex: "none" }}
            aria-label="HPL Peptides"
          >
            <img
              src="/img/logo-lockup.webp"
              alt="HPL Peptides"
              width={240}
              height={105}
              style={{ height: 30, width: "auto", display: "block" }}
            />
          </Link>
          <nav
            data-m="dt"
            style={{
              position: "relative",
              display: "flex",
              alignItems: "center",
              gap: 4,
              fontSize: "var(--text-body)",
            }}
            aria-label="Primary"
          >
            <div
              className="hpl-menu-wrap"
              data-menu="shop"
              onMouseEnter={() => openNow("shop")}
              onMouseLeave={closeSoon}
              onFocus={() => openNow("shop")}
              onBlur={closeSoon}
            >
              <Link
                className="hpl-navlink"
                href={ROUTES.products}
                aria-expanded={openMenu === "shop"}
                style={NAV_LINK_STYLE}
              >
                Products
              </Link>
              <div
                className={`hpl-panel${openMenu === "shop" ? " is-open" : ""}`}
                data-menu-panel="shop"
                style={{
                  position: "absolute",
                  top: "100%",
                  left: 0,
                  width: "min(500px,92vw)",
                  paddingTop: 8,
                }}
              >
                <div style={PANEL_STYLE}>
                  {products.map((p) => (
                    <Link
                      key={p.href + p.name}
                      className="hpl-menurow"
                      href={p.href}
                      style={{
                        display: "grid",
                        gridTemplateColumns: "38px 1fr auto",
                        gap: 12,
                        alignItems: "center",
                        padding: "8px 10px",
                        borderRadius: 8,
                        color: "var(--text-primary)",
                      }}
                    >
                      <span
                        style={{
                          height: 38,
                          borderRadius: 8,
                          background: "rgba(244,242,251,0.8)",
                          border: "1px solid rgba(228,224,240,0.9)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontFamily: "var(--font-mono)",
                          fontSize: "var(--text-micro)",
                          color: "var(--text-secondary)",
                          overflow: "hidden",
                          ...(p.imageUrl
                            ? {
                                backgroundImage: `url(${p.imageUrl})`,
                                backgroundSize: "cover",
                                backgroundPosition: "center",
                              }
                            : {}),
                        }}
                      >
                        {p.imageUrl ? "" : "VIAL"}
                      </span>
                      <span style={{ display: "flex", flexDirection: "column", gap: 1 }}>
                        <span
                          style={{
                            fontFamily: "var(--font-mono)",
                            fontSize: "var(--text-micro)",
                            letterSpacing: "0.06em",
                            color: "var(--text-secondary)",
                          }}
                        >
                          {p.sku}
                        </span>
                        <span style={{ fontSize: "var(--text-small)", fontWeight: 500 }}>
                          {p.name}
                        </span>
                        <span
                          style={{ fontSize: "var(--text-micro)", color: "var(--text-secondary)" }}
                        >
                          {p.klass}
                        </span>
                      </span>
                      <span
                        style={{
                          fontFamily: "var(--font-mono)",
                          fontSize: "var(--text-micro)",
                          color: "var(--success)",
                        }}
                      >
                        {p.purity}
                      </span>
                    </Link>
                  ))}
                  <Link
                    href={ROUTES.products}
                    style={{
                      display: "block",
                      marginTop: 3,
                      padding: 10,
                      borderTop: "1px solid rgba(23,16,43,0.08)",
                      fontSize: "var(--text-caption)",
                      fontWeight: 500,
                    }}
                  >
                    View all compounds →
                  </Link>
                </div>
              </div>
            </div>
            <div
              className="hpl-menu-wrap"
              data-menu="learn"
              onMouseEnter={() => openNow("learn")}
              onMouseLeave={closeSoon}
              onFocus={() => openNow("learn")}
              onBlur={closeSoon}
            >
              <Link
                className="hpl-navlink"
                href={ROUTES.learn}
                aria-expanded={openMenu === "learn"}
                style={NAV_LINK_STYLE}
              >
                Learn
              </Link>
              <div
                className={`hpl-panel${openMenu === "learn" ? " is-open" : ""}`}
                data-menu-panel="learn"
                style={{
                  position: "absolute",
                  top: "100%",
                  left: 0,
                  width: "min(460px,92vw)",
                  paddingTop: 8,
                }}
              >
                <div style={PANEL_STYLE}>
                  {articles.length > 0 ? (
                    <>
                      <div
                        style={{
                          fontFamily: "var(--font-mono)",
                          fontSize: "var(--text-micro)",
                          letterSpacing: "0.12em",
                          color: "var(--text-secondary)",
                          padding: "11px 10px 6px",
                        }}
                      >
                        FEATURED
                      </div>
                      {articles.map((a) => (
                        <Link
                          key={a.href}
                          className="hpl-menurow"
                          href={a.href}
                          data-m="row"
                          style={{
                            display: "grid",
                            gridTemplateColumns: "48px 1fr auto",
                            gap: 11,
                            alignItems: "center",
                            padding: "7px 10px",
                            borderRadius: 8,
                            color: "var(--text-primary)",
                          }}
                        >
                          <span
                            style={{
                              height: 34,
                              borderRadius: 8,
                              background: "rgba(244,242,251,0.8)",
                              border: "1px solid rgba(228,224,240,0.9)",
                            }}
                          />
                          <span style={{ fontSize: "var(--text-caption)" }}>{a.title}</span>
                          <span
                            style={{
                              fontFamily: "var(--font-mono)",
                              fontSize: "var(--text-micro)",
                              color: "var(--text-secondary)",
                            }}
                          >
                            {a.read}
                          </span>
                        </Link>
                      ))}
                    </>
                  ) : null}
                  <Link
                    href={ROUTES.learn}
                    style={{
                      display: "block",
                      marginTop: 3,
                      padding: 10,
                      borderTop: "1px solid rgba(23,16,43,0.08)",
                      fontSize: "var(--text-caption)",
                      fontWeight: 500,
                    }}
                  >
                    All guides →
                  </Link>
                </div>
              </div>
            </div>
            <Link className="hpl-navlink" href={ROUTES.coaLibrary} style={NAV_LINK_STYLE}>
              COAs
            </Link>
          </nav>
          <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 6 }}>
            <form
              ref={searchFormRef}
              className={`hpl-search${searchOpen ? " is-open" : ""}`}
              data-m="dt"
              data-no-wipe
              role="search"
              onSubmit={onSearch}
              style={{ display: "flex", alignItems: "center" }}
            >
              <input
                ref={searchInputRef}
                className="hpl-search-input"
                data-search-input
                type="search"
                name="q"
                placeholder="Compound or lot number"
                aria-label="Search compounds or lot numbers"
                tabIndex={searchOpen ? 0 : -1}
              />
              <button
                ref={searchBtnRef}
                className="hpl-iconbtn hpl-searchbtn"
                type={searchOpen ? "submit" : "button"}
                aria-label="Search"
                aria-expanded={searchOpen}
                onClick={() => {
                  if (!searchOpen) setSearchOpen(true)
                }}
                style={{
                  width: 44,
                  height: 44,
                  display: "grid",
                  placeItems: "center",
                  cursor: "pointer",
                }}
              >
                <SearchIcon />
              </button>
            </form>
            <Link
              className="hpl-iconbtn"
              href={ROUTES.account}
              aria-label="Account"
              data-m="dt"
              style={ICON_BTN_STYLE}
            >
              <AccountIcon />
            </Link>
            <Link
              className="hpl-iconbtn"
              href={ROUTES.cart}
              data-cart-open=""
              data-no-wipe=""
              aria-label={`Basket, ${cartCount} ${cartCount === 1 ? "item" : "items"}`}
              style={{
                height: 44,
                padding: "0 12px",
                display: "flex",
                alignItems: "center",
                gap: 8,
                border: "none",
                borderRadius: 8,
                cursor: "pointer",
                color: "var(--text-primary)",
                transition:
                  "background var(--duration-standard) var(--ease-standard),transform var(--duration-standard) var(--ease-standard)",
              }}
            >
              <BagIcon />
              <span
                data-cart-count
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: "var(--text-caption)",
                  background: "var(--brand)",
                  color: "#fff",
                  minWidth: 20,
                  height: 20,
                  borderRadius: 8,
                  display: "grid",
                  placeItems: "center",
                  padding: "0 6px",
                }}
              >
                {cartCount}
              </span>
            </Link>
            <button
              className="hpl-burger"
              type="button"
              aria-label="Menu"
              aria-expanded={drawerOpen}
              aria-controls="hpl-drawer"
              onClick={() => setDrawerOpen((o) => !o)}
              data-m="mb"
              style={{
                width: 44,
                height: 44,
                display: "grid",
                placeItems: "center",
                border: "none",
                borderRadius: 8,
                cursor: "pointer",
                color: "var(--text-primary)",
              }}
            >
              <MenuIcon />
            </button>
          </div>
        </div>
      </header>
      <div
        className={`hpl-drawer${drawerRendered ? " is-rendered" : ""}${drawerOpen ? " is-open" : ""}`}
        id="hpl-drawer"
        style={{ position: "fixed", inset: 0, zIndex: 80, overflow: "hidden" }}
      >
        <div
          className="hpl-drawer-scrim"
          onClick={() => setDrawerOpen(false)}
          style={{
            position: "absolute",
            inset: 0,
            background: "rgba(23,16,43,0.72)",
            backdropFilter: "blur(6px)",
            WebkitBackdropFilter: "blur(6px)",
          }}
        />
        <div
          className="hpl-drawer-panel"
          role="dialog"
          aria-label="Menu"
          aria-modal="true"
          style={{
            position: "absolute",
            top: 0,
            right: 0,
            bottom: 0,
            width: "min(360px,88vw)",
            background: "var(--surface)",
            display: "flex",
            flexDirection: "column",
            overflowY: "auto",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 12,
              padding: "16px 18px",
              borderBottom: "1px solid var(--border-light)",
            }}
          >
            <img
              src="/img/logo-lockup.webp"
              alt="HPL Peptides"
              width={240}
              height={105}
              style={{ height: 26, width: "auto", display: "block" }}
            />
            <button
              type="button"
              aria-label="Close menu"
              onClick={() => setDrawerOpen(false)}
              style={{
                width: 44,
                height: 44,
                display: "grid",
                placeItems: "center",
                background: "none",
                border: "none",
                borderRadius: 8,
                cursor: "pointer",
                color: "var(--text-primary)",
              }}
            >
              <CloseIcon />
            </button>
          </div>
          <form
            className="hpl-drawer-search"
            data-no-wipe
            role="search"
            onSubmit={onSearch}
            style={{ padding: "14px 18px 10px" }}
          >
            <label
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                height: 46,
                padding: "0 14px",
                border: "1px solid var(--border-light)",
                borderRadius: 999,
                background: "var(--surface-sunken)",
              }}
            >
              <SearchIcon muted />
              <input
                type="search"
                name="q"
                placeholder="Search compounds or lot numbers"
                aria-label="Search compounds or lot numbers"
                style={{
                  flex: 1,
                  minWidth: 0,
                  border: "none",
                  background: "none",
                  outline: "none",
                  fontFamily: "var(--font-sans)",
                  fontSize: "var(--text-small)",
                  color: "var(--text-primary)",
                }}
              />
            </label>
          </form>
          <nav
            style={{ display: "flex", flexDirection: "column", padding: "6px 10px 10px" }}
            aria-label="Mobile"
          >
            {drawerLinks.map((l) => (
              <Link
                key={l.label}
                className="hpl-drawer-link"
                href={l.href}
                onClick={() => setDrawerOpen(false)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 12,
                  minHeight: 52,
                  padding: "0 12px",
                  borderRadius: 8,
                  color: "var(--text-primary)",
                  fontSize: "var(--text-lead)",
                  fontWeight: "var(--weight-medium)",
                  letterSpacing: "var(--tracking-title)",
                }}
              >
                <span>{l.label}</span>
                <span
                  style={{
                    fontFamily: "var(--font-mono)",
                    fontSize: "var(--text-micro)",
                    letterSpacing: "0.08em",
                    color: "var(--text-secondary)",
                  }}
                >
                  {l.meta}
                </span>
              </Link>
            ))}
          </nav>
          {products.length > 0 ? (
            <div
              style={{
                marginTop: "auto",
                padding: 18,
                borderTop: "1px solid var(--border-light)",
                display: "grid",
                gap: 10,
              }}
            >
              <div
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: "var(--text-micro)",
                  letterSpacing: "0.12em",
                  color: "var(--text-secondary)",
                }}
              >
                IN STOCK NOW
              </div>
              {products.map((p) => (
                <Link
                  key={p.href + p.name}
                  href={p.href}
                  onClick={() => setDrawerOpen(false)}
                  style={{
                    display: "grid",
                    gridTemplateColumns: "36px minmax(0,1fr) auto",
                    gap: 12,
                    alignItems: "center",
                    padding: "6px 4px",
                    color: "var(--text-primary)",
                  }}
                >
                  <span
                    style={{
                      height: 36,
                      borderRadius: 8,
                      background: "var(--surface-sunken)",
                      border: "1px solid var(--border-light)",
                      display: "grid",
                      placeItems: "center",
                      fontFamily: "var(--font-mono)",
                      fontSize: 9,
                      color: "var(--text-secondary)",
                      overflow: "hidden",
                      ...(p.imageUrl
                        ? {
                            backgroundImage: `url(${p.imageUrl})`,
                            backgroundSize: "cover",
                            backgroundPosition: "center",
                          }
                        : {}),
                    }}
                  >
                    {p.imageUrl ? "" : "VIAL"}
                  </span>
                  <span
                    style={{
                      display: "block",
                      minWidth: 0,
                      fontSize: "var(--text-small)",
                      fontWeight: 500,
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {p.name}
                  </span>
                  <span
                    style={{
                      fontFamily: "var(--font-mono)",
                      fontSize: "var(--text-micro)",
                      color: "var(--success)",
                    }}
                  >
                    {p.purity}
                  </span>
                </Link>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </>
  )
}

function SearchIcon({ muted }: { muted?: boolean }) {
  return (
    <svg
      width="19"
      height="19"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden="true"
      style={muted ? { color: "var(--text-secondary)", flex: "none" } : undefined}
    >
      <circle cx="9" cy="9" r="6" />
      <line x1="13.5" y1="13.5" x2="17.5" y2="17.5" strokeLinecap="round" />
    </svg>
  )
}

function AccountIcon() {
  return (
    <svg
      width="19"
      height="19"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden="true"
    >
      <circle cx="10" cy="7" r="3.25" />
      <path d="M3.75 17c0-3.2 2.8-5.25 6.25-5.25S16.25 13.8 16.25 17" strokeLinecap="round" />
    </svg>
  )
}

function BagIcon() {
  return (
    <svg
      width="19"
      height="19"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden="true"
    >
      <rect x="3.25" y="6.25" width="13.5" height="10.5" rx="2" />
      <path d="M7 6.25V5a3 3 0 016 0v1.25" strokeLinecap="round" />
    </svg>
  )
}

function MenuIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <line x1="3" y1="6" x2="17" y2="6" />
      <line x1="3" y1="10.5" x2="17" y2="10.5" />
      <line x1="3" y1="15" x2="17" y2="15" />
    </svg>
  )
}

function CloseIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <line x1="5" y1="5" x2="15" y2="15" />
      <line x1="15" y1="5" x2="5" y2="15" />
    </svg>
  )
}
