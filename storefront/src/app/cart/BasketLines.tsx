"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState, useTransition } from "react"
import { formatEuro } from "@/components/live/format"
import { getCartAction, removeFromCartAction, updateQuantityAction } from "@/lib/actions/cart"
import { ROUTES } from "@/lib/routes"
import type { CartView } from "@/lib/types"

const QTY_BTN = { width: 36, height: 36, display: "grid", placeItems: "center", border: "none", borderRadius: 8, cursor: "pointer", color: "var(--text-primary)", fontSize: "var(--text-body)" } as const

/** Basket lines with quantity controls (same behaviour as the live cart drawer). */
export default function BasketLines({ initial }: { initial: CartView }) {
  const router = useRouter()
  const [cart, setCart] = useState(initial)
  const [pending, start] = useTransition()
  const change = (variantId: string, quantity: number) =>
    start(async () => {
      const f = new FormData()
      f.set("variantId", variantId)
      if (quantity <= 0) await removeFromCartAction(f)
      else { f.set("quantity", String(quantity)); await updateQuantityAction(f) }
      setCart(await getCartAction())
      router.refresh()
    })
  return (
    <div style={{ borderTop: "1px solid var(--border-light)", opacity: pending ? 0.6 : 1, transition: "opacity 160ms" }}>
      {cart.lines.map((l) => {
        const atMax = l.stockRemaining !== null && l.quantity >= l.stockRemaining
        return (
          <div key={l.lineId} data-m="row" style={{ display: "grid", gridTemplateColumns: "88px minmax(0,1fr) auto", gap: "18px", alignItems: "center", padding: "18px 0", borderBottom: "1px solid var(--border-light)" }}>
            <Link href={ROUTES.product(l.slug)} style={{ display: "grid", placeItems: "center", width: 88, height: 88, borderRadius: 8, background: "var(--surface-sunken)", ...(l.imageUrl ? { backgroundImage: `url("${l.imageUrl}")`, backgroundSize: "cover", backgroundPosition: "50% 50%" } : {}), fontFamily: "var(--font-mono)", fontSize: "var(--text-micro)", color: "var(--text-muted)", textAlign: "center", padding: 6 }}>
              {l.imageUrl ? null : "VIAL"}
            </Link>
            <div style={{ minWidth: 0 }}>
              <Link href={ROUTES.product(l.slug)} style={{ fontSize: "var(--text-card-title)", fontWeight: "var(--weight-medium)", letterSpacing: "var(--tracking-title)", color: "var(--text-primary)" }}>{l.name}</Link>
              <div style={{ fontFamily: "var(--font-mono)", fontSize: "var(--text-micro)", color: "var(--text-secondary)", marginTop: 6 }}>
                {[l.compoundClass, l.sizeMg, l.purityPct ? `${l.purityPct}%` : null, l.lotNumber ? `LOT ${l.lotNumber}` : null].filter(Boolean).join(" · ")}
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 12 }}>
                <div style={{ display: "inline-flex", alignItems: "center", border: "1px solid var(--border-light)", borderRadius: "var(--radius-pill)", padding: 2 }}>
                  <button type="button" className="hpl-qty" aria-label={`Decrease ${l.name}`} style={QTY_BTN} onClick={() => change(l.variantId, l.quantity - 1)}>−</button>
                  <span style={{ minWidth: 28, textAlign: "center", fontFamily: "var(--font-mono)", fontSize: "var(--text-small)" }}>{l.quantity}</span>
                  <button type="button" className="hpl-qty" aria-label={`Increase ${l.name}`} style={QTY_BTN} disabled={atMax} onClick={() => change(l.variantId, l.quantity + 1)}>+</button>
                </div>
                <button type="button" className="hpl-remove" style={{ background: "none", border: "none", padding: 0, cursor: "pointer", fontSize: "var(--text-caption)", color: "var(--text-secondary)", textDecoration: "underline" }} onClick={() => change(l.variantId, 0)}>Remove</button>
              </div>
            </div>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: "var(--text-small)" }}>{formatEuro(l.lineTotalCents)}</div>
          </div>
        )
      })}
    </div>
  )
}
