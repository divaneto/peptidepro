"use server"

import { revalidatePath } from "next/cache"
import { cookies } from "next/headers"
import { CART_COOKIE, getCart, getRegion, listCertificates, byLot } from "../data"
import { sdk } from "../medusa"
import { normaliseLot } from "../format"
import { authHeaders } from "../auth"
import type { AddToCartState, CartLine, CartView } from "../types"

const cookieOpts = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: 60 * 60 * 24 * 14,
}

const cents = (n: number | null | undefined) => Math.round(Number(n || 0) * 100)

async function ensureCart() {
  const existing = await getCart()
  if (existing) return existing
  const region = await getRegion()
  const { cart } = await sdk.store.cart.create({ region_id: region.id }, {}, await authHeaders())
  ;(await cookies()).set(CART_COOKIE, cart.id, cookieOpts)
  return cart
}

/** Basket contents in the shape the live site's CartDrawer expects. */
export async function getCartAction(): Promise<CartView> {
  const cart = await getCart()
  if (!cart?.items?.length) return { lines: [], itemCount: 0, subtotalCents: 0 }
  const lots = byLot(await listCertificates())
  const lines: CartLine[] = cart.items.map((i: any) => {
    const lot = (i.variant?.metadata?.lot_number as string) || null
    const cert = lot ? lots.get(normaliseLot(lot)) : undefined
    return {
      variantId: i.variant_id,
      lineId: i.id,
      quantity: i.quantity,
      name: i.product_title || i.title,
      compoundClass: i.product_subtitle || i.product?.subtitle || null,
      slug: i.product_handle || i.product?.handle || "",
      sizeMg: i.variant_title && i.variant_title !== "Standard" ? i.variant_title : null,
      purityPct: cert?.status === "released" ? cert.purity : null,
      lotNumber: lot,
      imageUrl: i.thumbnail || i.product?.thumbnail || null,
      stockRemaining: i.variant?.manage_inventory ? (i.variant?.inventory_quantity ?? null) : null,
      lineTotalCents: cents(i.original_total ?? i.total ?? i.unit_price * i.quantity),
    }
  })
  return {
    lines,
    itemCount: lines.reduce((n, l) => n + l.quantity, 0),
    subtotalCents: cents((cart as any).original_item_total ?? cart.item_total),
  }
}

/** useActionState handler for the product page's "Add to basket" form. */
export async function addToCartAction(_prev: AddToCartState, form: FormData): Promise<AddToCartState> {
  const variantId = String(form.get("variantId") || "")
  const quantity = Math.max(1, Math.min(50, Number(form.get("quantity") || 1)))
  if (!variantId) return { error: "Choose a size first." }
  try {
    const cart = await ensureCart()
    await sdk.store.cart.createLineItem(cart.id, { variant_id: variantId, quantity })
    revalidatePath("/", "layout")
    return { added: true }
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Could not add to basket." }
  }
}

async function lineFor(variantId: string) {
  const cart = await getCart()
  const line = cart?.items?.find((i) => i.variant_id === variantId)
  return { cart, line }
}

export async function updateQuantityAction(form: FormData): Promise<void> {
  const { cart, line } = await lineFor(String(form.get("variantId") || ""))
  const quantity = Number(form.get("quantity") || 0)
  if (!cart || !line) return
  if (quantity <= 0) await sdk.store.cart.deleteLineItem(cart.id, line.id)
  else await sdk.store.cart.updateLineItem(cart.id, line.id, { quantity: Math.min(quantity, 50) })
  revalidatePath("/", "layout")
}

export async function removeFromCartAction(form: FormData): Promise<void> {
  const { cart, line } = await lineFor(String(form.get("variantId") || ""))
  if (!cart || !line) return
  await sdk.store.cart.deleteLineItem(cart.id, line.id)
  revalidatePath("/", "layout")
}
