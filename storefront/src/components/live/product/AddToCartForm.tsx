"use client"

import { useActionState, useEffect } from "react"
import Link from "next/link"
import { ROUTES, openCartDrawer } from "@/lib/routes"
import { addToCartAction } from "@/lib/actions/cart"
import type { AddToCartState } from "@/lib/types"
import type { AddToCartFormProps } from "./types"

const initialState: AddToCartState = {}

/** Port of the live `AddToCartForm` (module 8979). */
export function AddToCartForm({ variantId, price, inStock, sizes, productName }: AddToCartFormProps) {
  const [state, formAction, pending] = useActionState(addToCartAction, initialState)

  useEffect(() => {
    if (state.added) openCartDrawer()
  }, [state])

  return (
    <>
      <form className="cart" id="hpl-purchase" action={formAction} data-purchase>
        <input type="hidden" name="variantId" value={variantId} />
        <input type="hidden" name="quantity" value="1" />
        <input type="hidden" name="mode" value="once" />
        <div style={{ marginTop: 30 }}>
          <button
            className="hpl-btn-primary"
            type="submit"
            disabled={pending || !inStock}
            style={{
              width: "100%",
              border: "none",
              cursor: inStock ? "pointer" : "not-allowed",
              opacity: inStock ? 1 : 0.6,
              fontSize: "var(--text-small)",
              fontWeight: "var(--weight-medium)",
              padding: "16px 24px",
              borderRadius: "var(--radius-pill)",
            }}
          >
            <span
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 16,
                width: "100%",
              }}
            >
              <span>{inStock ? (pending ? "Adding…" : "Add to basket") : "Out of stock"}</span>
              <span style={{ fontFamily: "var(--font-mono)" }}>{price}</span>
            </span>
          </button>
        </div>
        <div aria-live="polite">
          {state.error ? (
            <p style={{ margin: "10px 0 0", fontSize: "var(--text-caption)", color: "#b4304a" }}>
              {state.error}
            </p>
          ) : null}
          {state.added ? (
            <p style={{ margin: "10px 0 0", fontSize: "var(--text-caption)", color: "var(--success)" }}>
              {"Added to your basket."}
              {" "}
              <Link href={ROUTES.cart} style={{ color: "var(--brand)" }}>
                View basket →
              </Link>
            </p>
          ) : null}
        </div>
        {sizes.length > 1 ? (
          <div style={{ marginTop: 18 }}>
            <div
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: "var(--text-micro)",
                letterSpacing: "var(--tracking-eyebrow)",
                color: "var(--text-secondary)",
              }}
            >
              STRENGTH
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 10 }}>
              {sizes.map((s) =>
                s.inStock ? (
                  <Link
                    key={s.id}
                    className="hpl-size"
                    href={s.href}
                    aria-current={s.selected ? "true" : "false"}
                  >
                    {s.label}
                    <span className="hpl-size-price">{s.price}</span>
                  </Link>
                ) : (
                  <span key={s.id} className="hpl-size" aria-disabled="true">
                    {s.label}
                    <span className="hpl-size-price">Unavailable</span>
                  </span>
                ),
              )}
            </div>
          </div>
        ) : null}
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "6px 18px",
            marginTop: 12,
            fontFamily: "var(--font-mono)",
            fontSize: "var(--text-micro)",
            color: "var(--text-secondary)",
          }}
        >
          <span>Tracked dispatch</span>
          <span>{"·"}</span>
          <span>Guest checkout</span>
        </div>
      </form>
      {inStock ? (
        <div
          data-m="mb"
          className="hpl-buybar"
          style={{
            position: "fixed",
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 70,
            display: "flex",
            alignItems: "center",
            gap: 14,
            padding: "12px 18px calc(12px + env(safe-area-inset-bottom))",
            borderTop: "1px solid var(--border-light)",
          }}
        >
          <div style={{ minWidth: 0 }}>
            <div
              style={{
                fontSize: "var(--text-micro)",
                color: "var(--text-secondary)",
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {productName}
            </div>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: "var(--text-card-title)" }}>{price}</div>
          </div>
          <button
            className="hpl-btn-primary"
            type="submit"
            form="hpl-purchase"
            disabled={pending}
            style={{
              flex: 1,
              minWidth: 0,
              border: "none",
              cursor: "pointer",
              fontSize: "var(--text-small)",
              fontWeight: "var(--weight-medium)",
              padding: "14px 20px",
              borderRadius: "var(--radius-pill)",
            }}
          >
            {pending ? "Adding…" : "Add to basket"}
          </button>
        </div>
      ) : null}
    </>
  )
}

export default AddToCartForm
