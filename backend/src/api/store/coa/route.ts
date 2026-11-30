import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { COA_MODULE } from "../../../modules/coa"
import CoaModuleService from "../../../modules/coa/service"

/**
 * GET /store/coa?limit=50&product_handle=bpc-157
 * Published certificates (released + withdrawn), newest first.
 * Pending lots are not shown until the laboratory result is in.
 */
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const coa: CoaModuleService = req.scope.resolve(COA_MODULE)
  const limit = Math.min(Number(req.query.limit) || 50, 200)
  const filters: Record<string, unknown> = { status: ["released", "withdrawn"] }
  if (typeof req.query.product_handle === "string") filters.product_handle = req.query.product_handle

  const [all, count] = await coa.listAndCountCertificates(filters, { take: 500 })
  // Newest analysis first; lots without a date yet go last.
  const time = (d: unknown) => (d ? new Date(d as string).getTime() : -Infinity)
  const certificates = all
    .sort((a, b) => time(b.issued_at) - time(a.issued_at) || time(b.created_at) - time(a.created_at))
    .slice(0, limit)
  res.json({ certificates, count })
}
