/**
 * Initial HPL Peptides catalogue, taken from the live hplpeptides.ie
 * product list (30 Nov 2026). After seeding, manage products, prices,
 * stock and lots in the Medusa admin (/app) — not here.
 *
 * Prices are EUR, VAT-inclusive, in major units (38.99 = €38.99).
 */

import catalogue from "./catalogue-data"

export type Category = "Peptides" | "Blends" | "Consumables" | "Equipment"

export type SeedVariant = {
  title: string
  sku: string
  price: number
  inStock: boolean
  lot: string | null
  default: boolean
}

export type SeedProduct = {
  handle: string
  title: string
  subtitle: string | null
  badge: string | null
  category: Category
  rank: number
  lead: string | null
  description_html: string
  spec: { k: string; v: string }[] | null
  research: { text: string; url: string }[] | null
  terms: { k: string; v: string }[] | null
  variants: SeedVariant[]
}

/** Exact catalogue extracted from the live hplpeptides.ie (30 Nov 2026): 33 products, 57 sizes. */
export const CATALOGUE = catalogue as SeedProduct[]

/** Certificates of analysis already published on the live site. */
export const CERTIFICATES = [
  { lot_number: "R20260712", product_title: "R3TA", product_handle: "retatrutide-10mg", purity: "99", issued_at: "2026-10-23", lab: "Independent laboratory", document_url: null },
  { lot_number: "TSM10/202606", product_title: "Tesamorelin 10mg", product_handle: "tesamorelin-10mg", purity: "99", issued_at: "2026-10-23", lab: "Independent laboratory", document_url: null },
  { lot_number: "2510/202602", product_title: "SS-31", product_handle: "ss-31-10mg", purity: "99", issued_at: "2026-09-18", lab: "Analiza Bialek", document_url: null },
  { lot_number: "BB20/202602", product_title: "BPC-157 + TB-500", product_handle: "wolverine-blend-10mg", purity: "99", issued_at: "2026-09-18", lab: "Analiza Bialek", document_url: null },
  { lot_number: "RT/202602", product_title: "Retatrutide 10mg", product_handle: "r3ta-pen", purity: "99.87", issued_at: "2026-02-01", lab: "Independent laboratory", document_url: null },
  { lot_number: "CP10/202602", product_title: "CJC-1295 no DAC + Ipamorelin Research Use ONLY", product_handle: "ipamorelin-cjc-1295-10mg", purity: "99", issued_at: null, lab: "Independent laboratory", document_url: null },
  { lot_number: "MS40/202602", product_title: "MOTS-C", product_handle: "mots-c-10mg", purity: "99.52", issued_at: null, lab: "Independent laboratory", document_url: null, status: "pending" as const },
  { lot_number: "CP10/202602-1", product_title: "ICJC-1295 + Ipamorelin No DAC 5 mg + 5 mg Disposable Research Pen — Research Use Only", product_handle: "ipamorelin-cjc-1295-no-dac-5-mg-5-mg-disposable-research-pen-research-use-only", purity: "99", issued_at: null, lab: "Independent laboratory", document_url: null },
]

/**
 * Standard VAT rates for EU destinations (OSS: B2C distance sales are taxed at
 * the destination rate). Check these with your accountant before going live;
 * they can be edited later under Settings → Tax Regions in the admin.
 */
export const EU_VAT: Record<string, { name: string; rate: number }> = {
  ie: { name: "Ireland", rate: 23 },
  at: { name: "Austria", rate: 20 },
  be: { name: "Belgium", rate: 21 },
  bg: { name: "Bulgaria", rate: 20 },
  hr: { name: "Croatia", rate: 25 },
  cy: { name: "Cyprus", rate: 19 },
  cz: { name: "Czechia", rate: 21 },
  dk: { name: "Denmark", rate: 25 },
  ee: { name: "Estonia", rate: 24 },
  fi: { name: "Finland", rate: 25.5 },
  fr: { name: "France", rate: 20 },
  de: { name: "Germany", rate: 19 },
  gr: { name: "Greece", rate: 24 },
  hu: { name: "Hungary", rate: 27 },
  it: { name: "Italy", rate: 22 },
  lv: { name: "Latvia", rate: 21 },
  lt: { name: "Lithuania", rate: 21 },
  lu: { name: "Luxembourg", rate: 17 },
  mt: { name: "Malta", rate: 18 },
  nl: { name: "Netherlands", rate: 21 },
  pl: { name: "Poland", rate: 23 },
  pt: { name: "Portugal", rate: 23 },
  ro: { name: "Romania", rate: 21 },
  sk: { name: "Slovakia", rate: 23 },
  si: { name: "Slovenia", rate: 22 },
  es: { name: "Spain", rate: 21 },
  se: { name: "Sweden", rate: 25 },
}
