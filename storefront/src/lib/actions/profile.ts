"use server"

import { revalidatePath } from "next/cache"
import { authHeaders, getCustomer } from "../auth"
import { sdk } from "../medusa"
import type { FormState } from "../types"

const str = (f: FormData, k: string, max = 120) => String(f.get(k) || "").trim().slice(0, max)

export async function updateDetails(_prev: FormState, f: FormData): Promise<FormState> {
  const headers = await authHeaders()
  if (!headers.authorization) return { error: "Please sign in again." }
  const first_name = str(f, "first_name"), last_name = str(f, "last_name"), phone = str(f, "phone", 40)
  if (!first_name || !last_name) return { error: "Please give your first and last name." }
  try {
    await sdk.store.customer.update({ first_name, last_name, phone: phone || undefined }, {}, headers)
    revalidatePath("/account", "layout")
    return { ok: true, message: "Your details have been saved." }
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Could not save your details." }
  }
}

export async function saveAddress(_prev: FormState, f: FormData): Promise<FormState> {
  const headers = await authHeaders()
  const customer = await getCustomer()
  if (!customer || !headers.authorization) return { error: "Please sign in again." }
  const body = {
    first_name: str(f, "first_name"), last_name: str(f, "last_name"), company: str(f, "company") || undefined,
    address_1: str(f, "address_1"), address_2: str(f, "address_2") || undefined, city: str(f, "city"),
    province: str(f, "province") || undefined, postal_code: str(f, "postal_code", 20),
    country_code: str(f, "country_code", 2).toLowerCase() || "ie", phone: str(f, "phone", 40) || undefined,
    is_default_shipping: true, is_default_billing: true,
  }
  if (!body.first_name || !body.last_name || !body.address_1 || !body.city || !body.postal_code) {
    return { error: "Please fill in all required fields." }
  }
  try {
    const existing = customer.addresses?.[0]
    if (existing) await sdk.store.customer.updateAddress(existing.id, body, {}, headers)
    else await sdk.store.customer.createAddress(body, {}, headers)
    revalidatePath("/account", "layout")
    return { ok: true, message: "Address saved. It will be filled in at checkout." }
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Could not save the address." }
  }
}
