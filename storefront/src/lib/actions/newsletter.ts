"use server"

import { sdk } from "@/lib/medusa"

/** State read by the live NewsletterForm: `status` drives the colour, `message` replaces the default copy. */
export type NewsletterState = {
  status: "idle" | "success" | "error"
  message?: string
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export async function subscribe(
  _prevState: NewsletterState,
  formData: FormData,
): Promise<NewsletterState> {
  // Honeypot: bots fill the hidden "company" field. Pretend success, store nothing.
  if (String(formData.get("company") ?? "").trim()) {
    return { status: "success", message: "You're on the list. Check your inbox for your 10% code." }
  }

  const email = String(formData.get("email") ?? "").trim().toLowerCase()
  const source = String(formData.get("source") ?? "footer").trim().slice(0, 40) || "footer"

  if (!email || email.length > 254 || !EMAIL_RE.test(email)) {
    return { status: "error", message: "Enter a valid email address." }
  }

  try {
    const res = await sdk.client.fetch<{ ok: boolean; already?: boolean }>("/store/newsletter", {
      method: "POST",
      body: { email, source },
    })
    if (res?.already) {
      return { status: "success", message: "You're already on the list." }
    }
    return { status: "success", message: "You're on the list. Check your inbox for your 10% code." }
  } catch (err) {
    const message =
      err instanceof Error && err.message ? err.message : "Something went wrong. Please try again."
    return { status: "error", message }
  }
}
