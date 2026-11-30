"use server"

import { sdk } from "../medusa"

/** State read by the ported ContactForm (initial state: { status: "idle" }). */
export type ContactFormState = {
  status: "idle" | "success" | "error"
  message?: string
  values?: Record<string, string>
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const TOPICS = ["An order", "A certificate or lot number", "A compound or specification", "Something else"]

const str = (fd: FormData, key: string) => {
  const v = fd.get(key)
  return typeof v === "string" ? v.trim() : ""
}

const SUCCESS = "Thank you — we have your message and will reply within one working day."

export async function submitContact(_prev: ContactFormState, formData: FormData): Promise<ContactFormState> {
  const name = str(formData, "name")
  const email = str(formData, "email")
  const topic = str(formData, "topic")
  const orderNumber = str(formData, "orderNumber")
  const message = str(formData, "message")
  const values = { name, email, topic, orderNumber, message }

  // Honeypot: a hidden "company" field only bots fill in. Pretend it worked.
  if (str(formData, "company")) return { status: "success", message: SUCCESS }

  const err = (m: string): ContactFormState => ({ status: "error", message: m, values })
  if (!name) return err("Please enter your name.")
  if (name.length > 200) return err("That name is too long.")
  if (!email || !EMAIL_RE.test(email)) return err("Please enter a valid email address.")
  if (topic && !TOPICS.includes(topic)) return err("Please choose what your message is about.")
  if (orderNumber.length > 64) return err("That order number does not look right.")
  if (!message) return err("Please write a message.")
  if (message.length > 5000) return err("Your message is too long — please keep it under 5,000 characters.")

  try {
    await sdk.client.fetch<{ ok: boolean }>("/store/contact", {
      method: "POST",
      body: {
        name,
        email,
        subject: topic || "Something else",
        order_number: orderNumber || undefined,
        message,
      },
    })
  } catch (e) {
    const status = typeof e === "object" && e && "status" in e ? (e as { status?: number }).status : undefined
    if (status === 400 && e instanceof Error && e.message) return err(e.message)
    console.error("[submitContact]", e instanceof Error ? e.message : e)
    return err("Your message could not be sent. Please try again, or email lab@hplpeptides.ie.")
  }

  return { status: "success", message: SUCCESS }
}
