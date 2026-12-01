"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useCallback, useEffect, useRef, useState, useTransition } from "react"
import { getCartAction, removeFromCartAction, updateQuantityAction } from "@/lib/actions/cart"
import { CART_OPEN_EVENT, ROUTES } from "@/lib/routes"
import type { CartView } from "@/lib/types"
import { formatEuro, formatPurity, formatSize } from "./format"

/** Opens the drawer from anywhere (same as the live bundle's export `W`). */
export function openCartDrawer() {
  window.dispatchEvent(new Event(CART_OPEN_EVENT))
}

/**
 * Basket side drawer (live bundle module 1658). Mount once, in the root layout.
 * Opens on the `hpl:cart-open` window event or on a plain left click on any
 * element inside `[data-cart-open]` (captured at document level).
 */
export function CartDrawer() {
  const router = useRouter()
  const [rendered, setRendered] = useState(false)
  const [open, setOpen] = useState(false)
  const [cart, setCart] = useState<CartView | null>(null)
  const [pending, startTransition] = useTransition()
  const closeRef = useRef<HTMLButtonElement>(null)
  const returnFocusRef = useRef<Element | null>(null)

  const load = useCallback(async () => {
    setCart(await getCartAction())
  }, [])

  const show = useCallback(() => {
    returnFocusRef.current = document.activeElement
    setRendered(true)
    load()
    window.requestAnimationFrame(() => window.requestAnimationFrame(() => setOpen(true)))
  }, [load])

  const close = useCallback(() => {
    setOpen(false)
    window.setTimeout(() => setRendered(false), 320)
    ;(returnFocusRef.current as HTMLElement | null)?.focus?.({ preventScroll: true })
  }, [])

  function setQuantity(variantId: string, quantity: number) {
    startTransition(async () => {
      const form = new FormData()
      form.set("variantId", variantId)
      if (quantity <= 0) {
        await removeFromCartAction(form)
      } else {
        form.set("quantity", String(quantity))
        await updateQuantityAction(form)
      }
      await load()
      router.refresh()
    })
  }

  useEffect(() => {
    const onOpen = () => show()
    const onClick = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const target = e.target as Element | null
      if (target?.closest?.("[data-cart-open]")) {
        e.preventDefault()
        show()
      }
    }
    window.addEventListener(CART_OPEN_EVENT, onOpen)
    document.addEventListener("click", onClick, true)
    return () => {
      window.removeEventListener(CART_OPEN_EVENT, onOpen)
      document.removeEventListener("click", onClick, true)
    }
  }, [show])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close()
    }
    document.addEventListener("keydown", onKey)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    closeRef.current?.focus({ preventScroll: true })
    return () => {
      document.removeEventListener("keydown", onKey)
      document.body.style.overflow = prevOverflow
    }
  }, [open, close])

  if (!rendered) return null

  const lines = cart?.lines ?? []

  return (
    <div
      className={`hpl-drawer hpl-cartdrawer is-rendered${open ? " is-open" : ""}`}
      style={{ position: "fixed", inset: 0, zIndex: 90, overflow: "hidden" }}
    >
      <div
        className="hpl-drawer-scrim"
        onClick={close}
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
        aria-modal="true"
        aria-label="Basket"
        style={{
          position: "absolute",
          top: 0,
          right: 0,
          bottom: 0,
          width: "min(420px,92vw)",
          background: "var(--surface)",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
            padding: "18px 20px",
            borderBottom: "1px solid var(--border-light)",
            flex: "none",
          }}
        >
          <div
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: "var(--text-micro)",
              letterSpacing: "var(--tracking-eyebrow)",
              color: "var(--text-secondary)",
            }}
          >
            BASKET
            {cart && cart.itemCount > 0 ? ` · ${cart.itemCount}` : ""}
          </div>
          <button
            ref={closeRef}
            type="button"
            aria-label="Close basket"
            onClick={close}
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
              margin: "-10px -10px -10px 0",
            }}
          >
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
          </button>
        </div>
        <div
          style={{
            flex: 1,
            minHeight: 0,
            display: "flex",
            flexDirection: "column",
            opacity: pending ? 0.6 : 1,
            transition: "opacity 160ms",
          }}
        >
          {cart === null ? (
            <div
              style={{
                flex: 1,
                display: "grid",
                placeItems: "center",
                color: "var(--text-secondary)",
                fontSize: "var(--text-small)",
              }}
            >
              Loading your basket…
            </div>
          ) : lines.length === 0 ? (
            <div
              style={{
                flex: 1,
                display: "grid",
                placeItems: "center",
                padding: "40px 24px",
                textAlign: "center",
              }}
            >
              <div>
                <div
                  style={{
                    fontSize: "var(--text-subheading)",
                    fontWeight: "var(--weight-light)",
                    letterSpacing: "var(--tracking-heading)",
                  }}
                >
                  Nothing in the basket yet.
                </div>
                <p
                  style={{
                    fontSize: "var(--text-small)",
                    lineHeight: "var(--leading-body)",
                    color: "var(--text-secondary)",
                    margin: "12px auto 0",
                    maxWidth: "36ch",
                  }}
                >
                  Certificates are published against each lot as results return.
                </p>
                <div style={{ marginTop: 20 }}>
                  <Link
                    className="hpl-btn-primary"
                    href={ROUTES.products}
                    onClick={close}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      height: 44,
                      padding: "0 24px",
                      borderRadius: "var(--radius-pill)",
                      fontSize: "var(--text-small)",
                      fontWeight: "var(--weight-medium)",
                    }}
                  >
                    Browse the catalogue
                  </Link>
                </div>
              </div>
            </div>
          ) : (
            <>
              <div
                style={{
                  flex: 1,
                  minHeight: 0,
                  overflowY: "auto",
                  padding: "4px 20px 20px",
                }}
              >
                {lines.map((line) => {
                  const purity = formatPurity(line.purityPct)
                  const size = formatSize(line.sizeMg)
                  const atStockLimit =
                    line.stockRemaining !== null && line.quantity >= line.stockRemaining
                  return (
                    <div
                      key={line.variantId}
                      style={{
                        display: "grid",
                        gridTemplateColumns: "64px minmax(0,1fr)",
                        gap: 14,
                        alignItems: "start",
                        padding: "18px 0",
                        borderBottom: "1px solid var(--border-light)",
                      }}
                    >
                      <div
                        style={{
                          height: 64,
                          borderRadius: 8,
                          background: "var(--surface-sunken)",
                          border: "1px solid var(--border-light)",
                          display: "grid",
                          placeItems: "center",
                          fontFamily: "var(--font-mono)",
                          fontSize: 9,
                          color: "var(--text-muted)",
                          textAlign: "center",
                          padding: 6,
                          ...(line.imageUrl
                            ? {
                                backgroundImage: `url(${JSON.stringify(line.imageUrl)})`,
                                backgroundSize: "cover",
                                backgroundPosition: "center",
                              }
                            : {}),
                        }}
                      >
                        {line.imageUrl ? "" : line.name.toUpperCase()}
                      </div>
                      <div style={{ minWidth: 0 }}>
                        <div
                          style={{
                            display: "flex",
                            alignItems: "baseline",
                            justifyContent: "space-between",
                            gap: 12,
                          }}
                        >
                          <Link
                            href={ROUTES.product(line.slug)}
                            onClick={close}
                            style={{
                              fontSize: "var(--text-small)",
                              fontWeight: "var(--weight-medium)",
                            }}
                          >
                            {line.name}
                            {size ? (
                              <span style={{ color: "var(--text-secondary)", fontWeight: 400 }}>
                                {" "}
                                {size}
                              </span>
                            ) : null}
                          </Link>
                          <span
                            style={{
                              fontFamily: "var(--font-mono)",
                              fontSize: "var(--text-small)",
                              whiteSpace: "nowrap",
                            }}
                          >
                            {formatEuro(line.lineTotalCents)}
                          </span>
                        </div>
                        {line.compoundClass ? (
                          <div
                            style={{
                              fontSize: "var(--text-micro)",
                              color: "var(--text-secondary)",
                              marginTop: 3,
                            }}
                          >
                            {line.compoundClass}
                          </div>
                        ) : null}
                        {purity || line.lotNumber ? (
                          <div
                            style={{
                              display: "flex",
                              flexWrap: "wrap",
                              alignItems: "center",
                              gap: 6,
                              marginTop: 6,
                              fontFamily: "var(--font-mono)",
                              fontSize: "var(--text-micro)",
                              color: "var(--text-secondary)",
                            }}
                          >
                            {purity ? <span style={{ color: "var(--success)" }}>{purity}</span> : null}
                            {purity && line.lotNumber ? (
                              <span style={{ color: "var(--border-accent)" }}>{"·"}</span>
                            ) : null}
                            {line.lotNumber ? <span>Batch {line.lotNumber}</span> : null}
                          </div>
                        ) : null}
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 12,
                            marginTop: 10,
                          }}
                        >
                          <div
                            style={{
                              display: "flex",
                              flex: "none",
                              alignItems: "center",
                              border: "1px solid var(--border-light)",
                              borderRadius: "var(--radius-pill)",
                              overflow: "hidden",
                            }}
                          >
                            <button
                              className="hpl-qty"
                              type="button"
                              aria-label="Reduce quantity"
                              disabled={pending}
                              onClick={() => setQuantity(line.variantId, line.quantity - 1)}
                              style={{
                                flex: "none",
                                width: 38,
                                height: 38,
                                display: "grid",
                                placeItems: "center",
                                border: "none",
                                cursor: "pointer",
                                color: "var(--text-primary)",
                                fontSize: "var(--text-body)",
                                background: "none",
                              }}
                            >
                              −
                            </button>
                            <span
                              style={{
                                flex: "none",
                                minWidth: 28,
                                textAlign: "center",
                                fontFamily: "var(--font-mono)",
                                fontSize: "var(--text-small)",
                              }}
                            >
                              {line.quantity}
                            </span>
                            <button
                              className="hpl-qty"
                              type="button"
                              aria-label="Increase quantity"
                              disabled={pending || atStockLimit}
                              onClick={() => setQuantity(line.variantId, line.quantity + 1)}
                              style={{
                                flex: "none",
                                width: 38,
                                height: 38,
                                display: "grid",
                                placeItems: "center",
                                border: "none",
                                cursor: atStockLimit ? "not-allowed" : "pointer",
                                color: "var(--text-primary)",
                                fontSize: "var(--text-body)",
                                background: "none",
                                opacity: atStockLimit ? 0.4 : 1,
                              }}
                            >
                              +
                            </button>
                          </div>
                          <button
                            className="hpl-remove"
                            type="button"
                            disabled={pending}
                            onClick={() => setQuantity(line.variantId, 0)}
                            style={{
                              background: "none",
                              border: "none",
                              padding: 0,
                              cursor: "pointer",
                              fontFamily: "var(--font-sans)",
                              fontSize: "var(--text-micro)",
                              color: "var(--text-secondary)",
                              textDecoration: "underline",
                              textDecorationColor: "var(--border-accent)",
                              textUnderlineOffset: 3,
                            }}
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
              <div
                style={{
                  flex: "none",
                  padding: "18px 20px",
                  borderTop: "1px solid var(--border-light)",
                  background: "var(--surface-tint)",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "baseline",
                    justifyContent: "space-between",
                    gap: 16,
                  }}
                >
                  <span
                    style={{
                      fontSize: "var(--text-card-title)",
                      fontWeight: "var(--weight-medium)",
                    }}
                  >
                    Subtotal
                  </span>
                  <span
                    style={{
                      fontFamily: "var(--font-mono)",
                      fontSize: "var(--text-subheading)",
                    }}
                  >
                    {formatEuro(cart.subtotalCents)}
                  </span>
                </div>
                <div
                  style={{
                    fontFamily: "var(--font-mono)",
                    fontSize: "var(--text-micro)",
                    color: "var(--text-secondary)",
                    marginTop: 6,
                  }}
                >
                  Delivery shown in full at checkout · never added later
                </div>
                <div style={{ display: "grid", gap: 10, marginTop: 14 }}>
                  <Link
                    className="hpl-btn-primary"
                    href={ROUTES.checkout}
                    onClick={close}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      height: 48,
                      borderRadius: "var(--radius-pill)",
                      fontSize: "var(--text-small)",
                      fontWeight: "var(--weight-medium)",
                    }}
                  >
                    Continue to checkout
                  </Link>
                  <Link
                    className="hpl-btn-outline"
                    href={ROUTES.cart}
                    onClick={close}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      height: 44,
                      borderRadius: "var(--radius-pill)",
                      fontSize: "var(--text-small)",
                      fontWeight: "var(--weight-medium)",
                    }}
                  >
                    View basket
                  </Link>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default CartDrawer
