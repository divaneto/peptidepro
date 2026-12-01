import type { Metadata } from "next"
import Link from "next/link"
import { getCartAction } from "@/lib/actions/cart"
import { formatEuro } from "@/components/live/format"
import { BTN_OUTLINE, BTN_PRIMARY, EYEBROW, PageShell, PANEL, TotalsRow, TwoCol } from "@/components/live/shop"
import { ROUTES } from "@/lib/routes"
import BasketLines from "./BasketLines"

export const metadata: Metadata = { title: "Basket", robots: { index: false } }
export const dynamic = "force-dynamic"

/** Basket — empty state copied from the live /cart page; filled state in the same design. */
export default async function CartPage() {
  const cart = await getCartAction()
  if (!cart.lines.length) {
    return (
      <PageShell eyebrow="BASKET" title="Your basket is empty." intro="Every compound is listed with the lot number and purity of the certificate issued against it.">
        <div style={{ marginTop: "28px" }}>
          <Link className="hpl-btn-primary" style={BTN_PRIMARY} href={ROUTES.products}>Browse compounds</Link>
        </div>
      </PageShell>
    )
  }
  return (
    <PageShell eyebrow={`BASKET · ${cart.itemCount}`} title="Your basket.">
      <TwoCol
        main={<BasketLines initial={cart} />}
        aside={
          <div style={PANEL}>
            <div style={EYEBROW}>SUMMARY</div>
            <div style={{ marginTop: "14px" }}>
              <TotalsRow label="Subtotal" value={formatEuro(cart.subtotalCents)} />
              <TotalsRow label="Delivery" value="At checkout" muted />
              <TotalsRow label={<>Total <span style={{ fontSize: "var(--text-caption)", color: "var(--text-secondary)", fontWeight: 400 }}>incl. VAT</span></>} value={formatEuro(cart.subtotalCents)} strong />
            </div>
            <Link className="hpl-btn-primary" style={{ ...BTN_PRIMARY, width: "100%", marginTop: "20px" }} href={ROUTES.checkout}>Checkout</Link>
            <Link className="hpl-btn-outline" style={{ ...BTN_OUTLINE, width: "100%", marginTop: "10px" }} href={ROUTES.products}>Continue browsing</Link>
            <p style={{ fontSize: "var(--text-caption)", color: "var(--text-secondary)", margin: "14px 0 0" }}>Tracked delivery within Ireland is free on orders over €150.</p>
          </div>
        }
      />
    </PageShell>
  )
}
