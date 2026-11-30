import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { INBOX_MODULE } from "../../../../modules/inbox"
import InboxModuleService from "../../../../modules/inbox/service"

/** POST /store/newsletter/unsubscribe { token } */
export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const token = String(((req.body || {}) as Record<string, unknown>).token || "")
  const inbox: InboxModuleService = req.scope.resolve(INBOX_MODULE)
  const [sub] = token ? await inbox.listSubscribers({ unsubscribe_token: token }) : []
  if (sub && !sub.unsubscribed_at) await inbox.updateSubscribers({ id: sub.id, unsubscribed_at: new Date() })
  // Same answer whether or not the token exists.
  res.json({ ok: true })
}
