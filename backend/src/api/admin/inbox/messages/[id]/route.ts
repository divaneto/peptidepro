import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { MedusaError } from "@medusajs/framework/utils"
import { INBOX_MODULE } from "../../../../../modules/inbox"
import InboxModuleService from "../../../../../modules/inbox/service"

/** POST /admin/inbox/messages/:id { status: "new" | "read" | "archived" } */
export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const status = String(((req.body || {}) as Record<string, unknown>).status || "")
  if (!["new", "read", "archived"].includes(status)) throw new MedusaError(MedusaError.Types.INVALID_DATA, "Invalid status")
  const inbox: InboxModuleService = req.scope.resolve(INBOX_MODULE)
  res.json({ message: await inbox.updateContactMessages({ id: req.params.id, status: status as any }) })
}
