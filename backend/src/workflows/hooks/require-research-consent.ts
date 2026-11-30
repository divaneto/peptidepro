import { completeCartWorkflow } from "@medusajs/medusa/core-flows"
import { MedusaError } from "@medusajs/framework/utils"

/**
 * Orders cannot be placed unless the buyer confirmed, at checkout, that they
 * are 21+ and buying for laboratory research use only. The storefront records
 * this in the cart's metadata; it is copied onto the order for your records.
 */
completeCartWorkflow.hooks.validate(async ({ cart }) => {
  const meta = ((cart as any).metadata || {}) as Record<string, unknown>
  if (meta.research_use_confirmed !== true || meta.age_confirmed !== true) {
    throw new MedusaError(
      MedusaError.Types.NOT_ALLOWED,
      "Please confirm you are 21 or over and purchasing for laboratory research use only."
    )
  }
})
