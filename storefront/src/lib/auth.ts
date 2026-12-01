import "server-only"
import type { HttpTypes } from "@medusajs/types"
import { cookies } from "next/headers"
import { sdk } from "./medusa"

/** Customer session: the Medusa JWT lives in an httpOnly cookie. */
export const AUTH_COOKIE = "_hpl_jwt"

export async function getAuthToken(): Promise<string | null> {
  return (await cookies()).get(AUTH_COOKIE)?.value || null
}

export async function setAuthToken(token: string) {
  const jar = await cookies()
  // Attach any guest basket to the customer who just signed in.
  const cartId = jar.get("_hpl_cart_id")?.value
  if (cartId) {
    await sdk.store.cart.transferCart(cartId, {}, { authorization: `Bearer ${token}` }).catch(() => undefined)
  }
  jar.set(AUTH_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  })
}

export async function clearAuthToken() {
  ;(await cookies()).delete(AUTH_COOKIE)
}

/** Headers for authenticated store calls, e.g. sdk.store.order.list({}, await authHeaders()). */
export async function authHeaders(): Promise<Record<string, string>> {
  const token = await getAuthToken()
  return token ? { authorization: `Bearer ${token}` } : {}
}

/** The logged-in customer, or null. */
export async function getCustomer(): Promise<HttpTypes.StoreCustomer | null> {
  const headers = await authHeaders()
  if (!headers.authorization) return null
  try {
    const { customer } = await sdk.store.customer.retrieve({ fields: "*addresses" }, headers)
    return customer
  } catch {
    return null
  }
}
