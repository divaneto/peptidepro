import { model } from "@medusajs/framework/utils"

/**
 * A certificate of analysis for one production lot.
 * `lot_key` is the lot number normalised (upper-case, letters and digits only)
 * so "rt202602" finds "RT/202602".
 */
const Certificate = model.define("coa_certificate", {
  id: model.id({ prefix: "coa" }).primaryKey(),
  lot_number: model.text().searchable(),
  lot_key: model.text().unique(),
  product_title: model.text().searchable(),
  product_handle: model.text().nullable(),
  purity: model.text().nullable(), // e.g. "99.87" (percent); null until the lab returns
  method: model.text().default("RP-HPLC / MS"),
  lab: model.text().default("Independent laboratory"),
  identity: model.text().default("Confirmed"),
  specification: model.text().default("≥ 99.0 %"),
  issued_at: model.dateTime().nullable(),
  document_url: model.text().nullable(),
  status: model.enum(["pending", "released", "withdrawn"]).default("released"),
  notes: model.text().nullable(),
})

export default Certificate
