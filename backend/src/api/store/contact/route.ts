import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { MedusaError } from "@medusajs/framework/utils"
import { INBOX_MODULE } from "../../../modules/inbox"
import InboxModuleService from "../../../modules/inbox/service"
import { esc, layout, sendMail, SHOP } from "../../../lib/mailer"

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "")

/** POST /store/contact — stores the message and emails it to the shop inbox. */
export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const b = (req.body || {}) as Record<string, unknown>
  const data = {
    name: str(b.name, 120),
    email: str(b.email, 254).toLowerCase(),
    subject: str(b.subject, 120) || "Something else",
    order_number: str(b.order_number, 60) || null,
    message: str(b.message, 5000),
  }
  if (!data.name || !EMAIL.test(data.email) || data.message.length < 2) {
    throw new MedusaError(MedusaError.Types.INVALID_DATA, "Please give your name, a valid email address and a message.")
  }
  const inbox: InboxModuleService = req.scope.resolve(INBOX_MODULE)
  await inbox.createContactMessages(data)
  const logger = req.scope.resolve("logger")
  await sendMail(
    {
      to: SHOP.email,
      replyTo: data.email,
      subject: `[Contact] ${data.subject}${data.order_number ? ` · order ${data.order_number}` : ""} — ${data.name}`,
      text: `${data.name} <${data.email}>\nTopic: ${data.subject}\nOrder: ${data.order_number || "—"}\n\n${data.message}`,
      html: layout(data.subject, `<p><strong>${esc(data.name)}</strong> &lt;${esc(data.email)}&gt;<br>Order: ${esc(data.order_number || "—")}</p><p style="white-space:pre-wrap">${esc(data.message)}</p>`),
    },
    logger
  )
  res.json({ ok: true })
}
