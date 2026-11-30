import { z } from "@medusajs/framework/zod"

export const CertificateBody = z.object({
  lot_number: z.string().trim().min(1),
  product_title: z.string().trim().min(1),
  product_handle: z.string().trim().nullish(),
  purity: z.string().trim().regex(/^\d{1,3}(\.\d{1,3})?$/, "Purity as a number, e.g. 99.52").nullish(),
  method: z.string().trim().min(1).optional(),
  lab: z.string().trim().min(1).optional(),
  identity: z.string().trim().min(1).optional(),
  specification: z.string().trim().min(1).optional(),
  issued_at: z.coerce.date().nullish(),
  document_url: z.string().trim().url().nullish().or(z.literal("").transform(() => null)),
  status: z.enum(["pending", "released", "withdrawn"]).optional(),
  notes: z.string().nullish(),
})
export const CertificateUpdate = CertificateBody.partial()
export type CertificateBodyType = z.infer<typeof CertificateBody>
