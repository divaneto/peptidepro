import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { INBOX_MODULE } from "../../../../modules/inbox"
import InboxModuleService from "../../../../modules/inbox/service"

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const inbox: InboxModuleService = req.scope.resolve(INBOX_MODULE)
  const status = typeof req.query.status === "string" ? req.query.status : undefined
  const [messages, count] = await inbox.listAndCountContactMessages(status ? { status: status as any } : {}, {
    order: { created_at: "DESC" },
    take: 500,
  })
  res.json({ messages, count })
}
