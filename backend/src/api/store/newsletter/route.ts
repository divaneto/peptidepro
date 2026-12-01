import crypto from "node:crypto"
import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { MedusaError } from "@medusajs/framework/utils"
import { INBOX_MODULE } from "../../../modules/inbox"
import InboxModuleService from "../../../modules/inbox/service"
import { layout, sendMail, SHOP } from "../../../lib/mailer"

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
export const WELCOME_CODE = process.env.WELCOME_PROMO_CODE || "WELCOME10"

/** POST /store/newsletter { email, source } — subscribe and email the 10% code. */
export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const b = (req.body || {}) as Record<string, unknown>
  const email = typeof b.email === "string" ? b.email.trim().toLowerCase().slice(0, 254) : ""
  const source = typeof b.source === "string" ? b.source.slice(0, 40) : "footer"
  if (!EMAIL.test(email)) throw new MedusaError(MedusaError.Types.INVALID_DATA, "Enter a valid email address.")

  const inbox: InboxModuleService = req.scope.resolve(INBOX_MODULE)
  const [existing] = await inbox.listSubscribers({ email })
  if (existing && !existing.unsubscribed_at) return res.json({ ok: true, already: true })

  const sub = existing
    ? await inbox.updateSubscribers({ id: existing.id, unsubscribed_at: null, source })
    : await inbox.createSubscribers({ email, source, unsubscribe_token: crypto.randomBytes(24).toString("hex") })

  const unsubscribe = `${SHOP.url}/unsubscribe/${sub.unsubscribe_token}`
  await sendMail(
    {
      to: email,
      subject: "Your 10% code — HPL Peptides",
      text: `Thanks for joining. Use code ${WELCOME_CODE} at checkout for 10% off your first order.\n\nYou'll also hear about batch releases and new compounds.\n\nUnsubscribe: ${unsubscribe}`,
      html: layout(
        "Welcome — here’s 10% off.",
        `<p>Use this code at checkout for 10% off your first order:</p>
<p style="font-family:monospace;font-size:22px;letter-spacing:.08em;background:#F4F2FB;border-radius:8px;padding:14px 18px;display:inline-block">${WELCOME_CODE}</p>
<p>You'll also hear about batch releases and new compound notifications.</p>
<p style="font-size:12px"><a href="${unsubscribe}" style="color:#5A5370">Unsubscribe</a></p>`
      ),
    },
    req.scope.resolve("logger")
  )
  res.json({ ok: true, already: false })
}
