import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { MedusaError } from "@medusajs/framework/utils"
import { COA_MODULE } from "../../../../modules/coa"
import CoaModuleService, { normaliseLot } from "../../../../modules/coa/service"
import { CertificateUpdate } from "../validators"

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const coa: CoaModuleService = req.scope.resolve(COA_MODULE)
  res.json({ certificate: await coa.retrieveCertificate(req.params.id) })
}

export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const parsed = CertificateUpdate.safeParse(req.body)
  if (!parsed.success) {
    throw new MedusaError(MedusaError.Types.INVALID_DATA, parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; "))
  }
  const coa: CoaModuleService = req.scope.resolve(COA_MODULE)
  const data: Record<string, unknown> = { ...parsed.data }
  if (parsed.data.lot_number) data.lot_key = normaliseLot(parsed.data.lot_number)
  const certificate = await coa.updateCertificates({ id: req.params.id, ...data } as any)
  res.json({ certificate })
}

export async function DELETE(req: MedusaRequest, res: MedusaResponse) {
  const coa: CoaModuleService = req.scope.resolve(COA_MODULE)
  await coa.deleteCertificates(req.params.id)
  res.json({ id: req.params.id, object: "coa_certificate", deleted: true })
}
