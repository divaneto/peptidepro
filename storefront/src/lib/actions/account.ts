"use server"

import { redirect } from "next/navigation"
import { sdk } from "../medusa"
import { clearAuthToken, setAuthToken } from "../auth"
import { ROUTES } from "../routes"

/**
 * State read by the ported account forms (useActionState).
 * `success` drives the forms' confirmation panels exactly as on the live site.
 */
export type AccountFormState = {
  error?: string
  values?: Record<string, string>
  success?: "check-email" | "password-set"
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const MIN_PASSWORD = 10
const GENERIC_ERROR = "Something went wrong on our side. Please try again in a moment."

const str = (fd: FormData, key: string) => {
  const v = fd.get(key)
  return typeof v === "string" ? v.trim() : ""
}
/** Password fields are not trimmed: spaces are allowed in a pass-phrase. */
const raw = (fd: FormData, key: string) => {
  const v = fd.get(key)
  return typeof v === "string" ? v : ""
}

const statusOf = (e: unknown): number | undefined =>
  typeof e === "object" && e !== null && "status" in e && typeof (e as { status: unknown }).status === "number"
    ? (e as { status: number }).status
    : undefined
const messageOf = (e: unknown) => (e instanceof Error ? e.message : String(e ?? ""))

/** Only same-site relative paths are allowed as a post-login destination. */
function safeNext(next: string): string {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return ROUTES.account
  return next
}

/**
 * Email/password login against Medusa. The shared SDK instance stores nothing server-side
 * (no browser storage → "nostore"), but we never rely on it: the JWT is returned and kept
 * only in the httpOnly cookie.
 */
async function loginToken(email: string, password: string): Promise<string | null> {
  try {
    const res = await sdk.auth.login("customer", "emailpass", { email, password })
    return typeof res === "string" ? res : null
  } catch (e) {
    const s = statusOf(e)
    if (s === 401 || s === 400) return null
    throw e
  }
}

async function hasCustomer(token: string): Promise<boolean> {
  try {
    await sdk.store.customer.retrieve({ fields: "id" }, { authorization: `Bearer ${token}` })
    return true
  } catch {
    return false
  }
}

// ---------------------------------------------------------------------------
// Sign in
// ---------------------------------------------------------------------------

export async function signIn(_prev: AccountFormState, formData: FormData): Promise<AccountFormState> {
  const email = str(formData, "email").toLowerCase()
  const password = raw(formData, "password")
  const next = safeNext(str(formData, "next"))
  const values = { email }

  if (!email || !password) return { error: "Enter your email address and password.", values }
  if (!EMAIL_RE.test(email)) return { error: "Enter a valid email address.", values }

  let token: string | null
  try {
    token = await loginToken(email, password)
  } catch (e) {
    console.error("[signIn]", messageOf(e))
    return { error: GENERIC_ERROR, values }
  }
  if (!token) return { error: "That email and password do not match an account.", values }

  // An identity without a customer record (e.g. a half-finished registration) cannot use the account area.
  if (!(await hasCustomer(token))) return { error: "That email and password do not match an account.", values }

  await setAuthToken(token)
  redirect(next)
}

// ---------------------------------------------------------------------------
// Register
// ---------------------------------------------------------------------------

export async function register(_prev: AccountFormState, formData: FormData): Promise<AccountFormState> {
  const firstName = str(formData, "firstName")
  const lastName = str(formData, "lastName")
  const email = str(formData, "email").toLowerCase()
  const password = raw(formData, "password")
  const phone = str(formData, "phone")
  const values = { firstName, lastName, email }

  if (!email) return { error: "Enter your email address.", values }
  if (!EMAIL_RE.test(email)) return { error: "Enter a valid email address.", values }
  if (password.length < MIN_PASSWORD) return { error: "Your password needs at least 10 characters.", values }
  if (firstName.length > 100 || lastName.length > 100) return { error: "That name is too long.", values }

  const alreadyRegistered: AccountFormState = {
    error: "An account already exists for that email address. Sign in, or reset your password if you have forgotten it.",
    values,
  }

  // 1. Create the email/password identity → registration token.
  let regToken: string | null = null
  try {
    regToken = await sdk.auth.register("customer", "emailpass", { email, password })
  } catch (e) {
    const exists = /already exists/i.test(messageOf(e))
    if (!exists) {
      console.error("[register] identity", messageOf(e))
      return { error: GENERIC_ERROR, values }
    }
    // The identity exists. If the password matches and no customer was ever created for it
    // (an earlier registration that failed half-way), finish that registration; otherwise refuse.
    try {
      const t = await loginToken(email, password)
      if (!t || (await hasCustomer(t))) return alreadyRegistered
      regToken = t
    } catch (err) {
      console.error("[register] recover", messageOf(err))
      return alreadyRegistered
    }
  }

  // 2. Create the customer, authorised by the registration token.
  try {
    await sdk.store.customer.create(
      {
        email,
        first_name: firstName || undefined,
        last_name: lastName || undefined,
        ...(phone ? { phone } : {}),
      },
      {},
      { authorization: `Bearer ${regToken}` },
    )
  } catch (e) {
    if (/already exists/i.test(messageOf(e))) return alreadyRegistered
    console.error("[register] customer", messageOf(e))
    return { error: GENERIC_ERROR, values }
  }

  // 3. Log in to get a session token bound to the new customer.
  let token: string | null = null
  try {
    token = await loginToken(email, password)
  } catch (e) {
    console.error("[register] login", messageOf(e))
  }
  if (!token) redirect(ROUTES.login)

  await setAuthToken(token)
  redirect(ROUTES.account)
}

// ---------------------------------------------------------------------------
// Password reset
// ---------------------------------------------------------------------------

export async function requestPasswordReset(_prev: AccountFormState, formData: FormData): Promise<AccountFormState> {
  const email = str(formData, "email").toLowerCase()
  if (!email || !EMAIL_RE.test(email)) return { error: "Enter a valid email address." }

  try {
    await sdk.auth.resetPassword("customer", "emailpass", { identifier: email })
  } catch (e) {
    // Never reveal whether an account exists: log and show the same neutral confirmation.
    console.error("[requestPasswordReset]", messageOf(e))
  }
  return { success: "check-email" }
}

export async function resetPassword(_prev: AccountFormState, formData: FormData): Promise<AccountFormState> {
  const token = str(formData, "token")
  const email = str(formData, "email").toLowerCase()
  const password = raw(formData, "password")

  if (!token || !email) return { error: "This link is incomplete. Request a new one from the reset page." }
  if (password.length < MIN_PASSWORD) return { error: "Your password needs at least 10 characters." }

  try {
    await sdk.auth.updateProvider("customer", "emailpass", { email, password }, token)
  } catch (e) {
    const s = statusOf(e)
    if (s === 401 || s === 403 || s === 400) {
      return { error: "This link has expired or has already been used. Request a new one from the reset page." }
    }
    console.error("[resetPassword]", messageOf(e))
    return { error: GENERIC_ERROR }
  }

  // Drop this browser's session so the next sign-in uses the new password.
  await clearAuthToken()
  return { success: "password-set" }
}

// ---------------------------------------------------------------------------
// Sign out
// ---------------------------------------------------------------------------

export async function signOut(): Promise<void> {
  await clearAuthToken()
  redirect(ROUTES.home)
}
