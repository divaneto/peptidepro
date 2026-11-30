import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { MedusaError } from "@medusajs/framework/utils"
import { COA_MODULE } from "../../../../modules/coa"
import CoaModuleService, { normaliseLot } from "../../../../modules/coa/service"

/** GET /store/coa/:lot — look up one certificate; "rt202602" finds "RT/202602". */
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const coa: CoaModuleService = req.scope.resolve(COA_MODULE)
  const [certificate] = await coa.listCertificates({
    lot_key: normaliseLot(req.params.lot),
    status: ["released", "withdrawn"],
  })
  if (!certificate) {
    throw new MedusaError(MedusaError.Types.NOT_FOUND, "No certificate has been published for that lot number.")
  }
  res.json({ certificate })
}
