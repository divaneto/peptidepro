import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { MedusaError } from "@medusajs/framework/utils"
import { COA_MODULE } from "../../../modules/coa"
import CoaModuleService, { normaliseLot } from "../../../modules/coa/service"
import { CertificateBody } from "./validators"

/** GET /admin/coa — all certificates including pending ones. */
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const coa: CoaModuleService = req.scope.resolve(COA_MODULE)
  const q = typeof req.query.q === "string" ? req.query.q : undefined
  const [certificates, count] = await coa.listAndCountCertificates(
    q ? { lot_key: { $like: `%${normaliseLot(q)}%` } } : {},
    { order: { created_at: "DESC" }, take: 500 }
  )
  res.json({ certificates, count })
}

/** POST /admin/coa — publish a new certificate. */
export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const parsed = CertificateBody.safeParse(req.body)
  if (!parsed.success) {
    throw new MedusaError(MedusaError.Types.INVALID_DATA, parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; "))
  }
  const coa: CoaModuleService = req.scope.resolve(COA_MODULE)
  const lot_key = normaliseLot(parsed.data.lot_number)
  if ((await coa.listCertificates({ lot_key })).length) {
    throw new MedusaError(MedusaError.Types.DUPLICATE_ERROR, `A certificate for lot ${parsed.data.lot_number} already exists.`)
  }
  const certificate = await coa.createCertificates({ ...parsed.data, lot_key } as any)
  res.status(201).json({ certificate })
}
