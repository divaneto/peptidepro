import { MedusaService } from "@medusajs/framework/utils"
import Certificate from "./models/certificate"

export const normaliseLot = (lot: string) =>
  String(lot || "").toUpperCase().replace(/[^A-Z0-9]/g, "")

class CoaModuleService extends MedusaService({ Certificate }) {}

export default CoaModuleService
