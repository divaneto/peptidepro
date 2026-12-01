import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { COA_MODULE } from "../../../modules/coa"
import CoaModuleService from "../../../modules/coa/service"

/**
 * GET /store/coa?limit=50&product_handle=bpc-157
 * Published certificates (released + withdrawn), newest first.
 * Pending lots are only included with ?include_pending=1.
 */
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const coa: CoaModuleService = req.scope.resolve(COA_MODULE)
  const limit = Math.min(Number(req.query.limit) || 50, 200)
  // include_pending=1 also returns lots still awaiting their certificate (purity only shown on product cards).
  const statuses = req.query.include_pending === "1" ? ["released", "withdrawn", "pending"] : ["released", "withdrawn"]
  const filters: Record<string, unknown> = { status: statuses }
  if (typeof req.query.product_handle === "string") filters.product_handle = req.query.product_handle

  const [all, count] = await coa.listAndCountCertificates(filters, { take: 500 })
  // Newest analysis first; lots without a date yet go last.
  const time = (d: unknown) => (d ? new Date(d as string).getTime() : -Infinity)
  const certificates = all
    .sort((a, b) => time(b.issued_at) - time(a.issued_at) || time(b.created_at) - time(a.created_at))
    .slice(0, limit)
  res.json({ certificates, count })
}
