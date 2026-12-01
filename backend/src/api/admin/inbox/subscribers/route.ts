import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { INBOX_MODULE } from "../../../../modules/inbox"
import InboxModuleService from "../../../../modules/inbox/service"

/** GET /admin/inbox/subscribers[?format=csv] */
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const inbox: InboxModuleService = req.scope.resolve(INBOX_MODULE)
  const [subscribers, count] = await inbox.listAndCountSubscribers({}, { order: { created_at: "DESC" }, take: 10000 })
  if (req.query.format === "csv") {
    const rows = subscribers.filter((s) => !s.unsubscribed_at).map((s) => `${s.email},${s.source},${new Date(s.created_at).toISOString()}`)
    res.setHeader("Content-Type", "text/csv; charset=utf-8")
    res.setHeader("Content-Disposition", 'attachment; filename="hpl-subscribers.csv"')
    return res.send(["email,source,subscribed_at", ...rows].join("\n"))
  }
  res.json({ subscribers, count })
}
