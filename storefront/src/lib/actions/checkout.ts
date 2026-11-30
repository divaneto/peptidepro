"use server"

import { revalidatePath } from "next/cache"
import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { sdk } from "../medusa"
import { CART_COOKIE, getCart, getRegion } from "../data"

const cookieOpts = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: 60 * 60 * 24 * 14,
}

type Result = { ok: true } | { ok: false; error: string }
const fail = (e: unknown): { ok: false; error: string } => ({ ok: false, error: e instanceof Error ? e.message : "Something went wrong. Please try again." })

async function ensureCart() {
  const existing = await getCart()
  if (existing) return existing
  const region = await getRegion()
  const { cart } = await sdk.store.cart.create({ region_id: region.id })
  ;(await cookies()).set(CART_COOKIE, cart.id, cookieOpts)
  return cart
}

export async function addToCart(variantId: string, quantity = 1): Promise<Result> {
  try {
    const cart = await ensureCart()
    await sdk.store.cart.createLineItem(cart.id, { variant_id: variantId, quantity })
    revalidatePath("/", "layout")
    return { ok: true }
  } catch (e) {
    return fail(e)
  }
}

export async function updateQuantity(lineId: string, quantity: number): Promise<Result> {
  try {
    const cart = await getCart()
    if (!cart) return { ok: false, error: "Your basket has expired." }
    if (quantity < 1) await sdk.store.cart.deleteLineItem(cart.id, lineId)
    else await sdk.store.cart.updateLineItem(cart.id, lineId, { quantity })
    revalidatePath("/", "layout")
    return { ok: true }
  } catch (e) {
    return fail(e)
  }
}

export type CheckoutDetails = {
  email: string
  first_name: string
  last_name: string
  company?: string
  address_1: string
  address_2?: string
  city: string
  province?: string
  postal_code: string
  country_code: string
  phone?: string
}

/** Step 1: contact + delivery address. Returns available shipping options. */
export async function saveDetails(d: CheckoutDetails) {
  try {
    const cart = await getCart()
    if (!cart) return { ok: false as const, error: "Your basket has expired." }
    const address = {
      first_name: d.first_name.trim(), last_name: d.last_name.trim(), company: d.company?.trim() || undefined,
      address_1: d.address_1.trim(), address_2: d.address_2?.trim() || undefined, city: d.city.trim(),
      province: d.province?.trim() || undefined, postal_code: d.postal_code.trim(),
      country_code: d.country_code.toLowerCase(), phone: d.phone?.trim() || undefined,
    }
    await sdk.store.cart.update(cart.id, { email: d.email.trim(), shipping_address: address, billing_address: address })
    const { shipping_options } = await sdk.store.fulfillment.listCartOptions({ cart_id: cart.id })
    return {
      ok: true as const,
      options: shipping_options.map((o: any) => ({
        id: o.id as string, name: (o.type?.label || o.name) as string,
        description: (o.type?.description || "") as string, amount: Number(o.amount ?? o.calculated_price?.calculated_amount ?? 0),
      })),
    }
  } catch (e) {
    return fail(e)
  }
}

/** Step 2: chosen delivery method. */
export async function chooseShipping(optionId: string): Promise<Result> {
  try {
    const cart = await getCart()
    if (!cart) return { ok: false, error: "Your basket has expired." }
    await sdk.store.cart.addShippingMethod(cart.id, { option_id: optionId })
    revalidatePath("/checkout")
    return { ok: true }
  } catch (e) {
    return fail(e)
  }
}

/** Payment methods enabled on the region (card via Stripe and/or bank transfer). */
export async function paymentProviders() {
  const region = await getRegion()
  const { payment_providers } = await sdk.store.payment.listPaymentProviders({ region_id: region.id })
  return payment_providers.map((p) => p.id)
}

/**
 * Step 3: declarations + payment. Records the research-use consent on the cart
 * (the backend refuses to complete a cart without it) and starts a payment
 * session. For card payments it returns the Stripe client secret.
 */
export async function preparePayment(providerId: string, consent: { age: boolean; research: boolean }) {
  try {
    if (!consent.age || !consent.research) {
      return { ok: false as const, error: "Please confirm both declarations to continue." }
    }
    const cart = await getCart()
    if (!cart) return { ok: false as const, error: "Your basket has expired." }
    await sdk.store.cart.update(cart.id, {
      metadata: { ...(cart.metadata || {}), age_confirmed: true, research_use_confirmed: true, consent_at: new Date().toISOString() },
    })
    const fresh = await getCart()
    const { payment_collection } = await sdk.store.payment.initiatePaymentSession(fresh as any, { provider_id: providerId })
    const session = payment_collection?.payment_sessions?.find((s) => s.provider_id === providerId)
    return { ok: true as const, clientSecret: (session?.data?.client_secret as string | undefined) || null }
  } catch (e) {
    return fail(e)
  }
}

/** Final step: turn the cart into an order. */
export async function placeOrder() {
  const cart = await getCart()
  if (!cart) return { ok: false as const, error: "Your basket has expired." }
  let orderId: string
  try {
    const result = await sdk.store.cart.complete(cart.id)
    if (result.type !== "order") {
      return { ok: false as const, error: (result as any).error?.message || "Payment could not be completed." }
    }
    orderId = result.order.id
  } catch (e) {
    return fail(e)
  }
  ;(await cookies()).delete(CART_COOKIE)
  revalidatePath("/", "layout")
  redirect(`/checkout/confirmation/${orderId}`)
}

/** Apply a discount code (e.g. the newsletter WELCOME10). */
export async function applyPromo(code: string): Promise<Result> {
  try {
    const cart = await getCart()
    if (!cart) return { ok: false, error: "Your basket has expired." }
    const clean = code.trim().toUpperCase()
    if (!clean) return { ok: false, error: "Enter a code." }
    const { cart: updated } = await sdk.store.cart.addPromotions(cart.id, { promo_codes: [clean] })
    if (!updated.promotions?.some((p) => p.code?.toUpperCase() === clean)) {
      return { ok: false, error: "That code isn’t valid for this basket." }
    }
    revalidatePath("/checkout")
    return { ok: true }
  } catch (e) {
    return fail(e)
  }
}

export async function removePromo(code: string): Promise<Result> {
  try {
    const cart = await getCart()
    if (!cart) return { ok: false, error: "Your basket has expired." }
    await sdk.store.cart.removePromotions(cart.id, { promo_codes: [code] })
    revalidatePath("/checkout")
    return { ok: true }
  } catch (e) {
    return fail(e)
  }
}
