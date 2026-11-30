/**
 * Initial HPL Peptides catalogue, taken from the live hplpeptides.ie
 * product list (30 Nov 2026). After seeding, manage products, prices,
 * stock and lots in the Medusa admin (/app) — not here.
 *
 * Prices are EUR, VAT-inclusive, in major units (38.99 = €38.99).
 */

export type Category = "Peptides" | "Blends" | "Consumables" | "Equipment"

export type SeedVariant = {
  title: string
  price: number
  inStock: boolean
  lot?: string
}

export type SeedProduct = {
  title: string
  handle: string
  subtitle?: string
  category: Category
  variants: SeedVariant[]
  /** Option name shown on the product page when there are several variants */
  optionTitle?: string
}

const one = (price: number, inStock = true, lot?: string, title = "Standard"): SeedVariant[] => [
  { title, price, inStock, lot },
]

export const CATALOGUE: SeedProduct[] = [
  { title: "R3TA", handle: "retatrutide-10mg", subtitle: "Research peptide", category: "Peptides", variants: one(109, true, "R20260712", "10 mg") },
  { title: "BPC-157 + TB-500", handle: "wolverine-blend-10mg", subtitle: "Dual-peptide blend", category: "Blends", variants: one(85.99, true, "BB20/202602", "10 mg") },
  { title: "MOTS-C", handle: "mots-c", subtitle: "Mitochondrial-derived peptide", category: "Peptides", variants: one(35.99, true, "MS40/202602") },
  { title: "SS-31", handle: "ss-31", subtitle: "Mitochondria-targeted tetrapeptide", category: "Peptides", variants: one(39.99, true, "2510/202602") },
  { title: "CJC-1295 no DAC + Ipamorelin", handle: "cjc-1295-no-dac-ipamorelin", subtitle: "Dual-peptide blend", category: "Blends", variants: one(56.99, true, "CP10/202602") },
  { title: "Tesamorelin 10mg", handle: "tesamorelin-10mg", subtitle: "Synthetic peptide", category: "Peptides", variants: one(105, true, "TSM10/202606", "10 mg") },
  { title: "CJC-1295 + Ipamorelin No DAC 5 mg + 5 mg Research Pen", handle: "cjc-1295-ipamorelin-research-pen", subtitle: "Disposable research pen", category: "Blends", variants: one(90, true, "CP10/202602-1") },
  { title: "Bacteriostatic water 10ml", handle: "bacteriostatic-water-10ml", subtitle: "9.68 mg/ml · sealed vial", category: "Consumables", variants: one(10) },
  {
    title: "BPC-157", handle: "bpc-157", subtitle: "Pentadecapeptide", category: "Peptides", optionTitle: "Strength",
    variants: [
      { title: "5 mg", price: 24.99, inStock: false },
      { title: "10 mg", price: 38.99, inStock: true },
    ],
  },
  { title: "GHK-Cu", handle: "ghk-cu", subtitle: "Copper-binding tripeptide", category: "Peptides", variants: one(59, false) },
  { title: "NAD+", handle: "nad", subtitle: "Dinucleotide", category: "Peptides", variants: one(69.99) },
  { title: "Tesamorelin", handle: "tesamorelin", subtitle: "Synthetic peptide", category: "Peptides", variants: one(68) },
  { title: "ARA-290", handle: "ara-290", subtitle: "Synthetic peptide", category: "Peptides", variants: one(59.99) },
  { title: "5-Amino-1MQ", handle: "5-amino-1mq", subtitle: "Quinoline derivative", category: "Peptides", variants: one(39.99) },
  { title: "AOD-9604", handle: "aod-9604", subtitle: "Synthetic peptide", category: "Peptides", variants: one(37.99) },
  { title: "Epithalon", handle: "epithalon", subtitle: "Tetrapeptide", category: "Peptides", variants: one(25) },
  { title: "HCG", handle: "hcg", subtitle: "Glycoprotein hormone", category: "Peptides", variants: one(119) },
  { title: "Selank", handle: "selank", subtitle: "Heptapeptide", category: "Peptides", variants: one(16.99, false) },
  { title: "Semax", handle: "semax", subtitle: "Heptapeptide", category: "Peptides", variants: one(17.99, false) },
  { title: "TB-500", handle: "tb-500", subtitle: "Thymosin beta-4 fragment", category: "Peptides", variants: one(32.99, false) },
  { title: "LL-37", handle: "ll-37", subtitle: "Antimicrobial peptide", category: "Peptides", variants: one(46) },
  { title: "Thymosin Alpha-1", handle: "thymosin-alpha-1", subtitle: "Thymic peptide", category: "Peptides", variants: one(72.99) },
  { title: "Melanotan II", handle: "melanotan-ii", subtitle: "Cyclic heptapeptide", category: "Peptides", variants: one(28.99) },
  { title: "PT-141", handle: "pt-141", subtitle: "Melanocortin peptide", category: "Peptides", variants: one(27) },
  { title: "NAD+ (large)", handle: "nad-large", subtitle: "Dinucleotide", category: "Peptides", variants: one(113) },
  { title: "GHK-Cu Disposable Research Pen", handle: "ghk-cu-research-pen", subtitle: "Disposable research pen", category: "Peptides", variants: one(68) },
  { title: "R3TA Research Pen", handle: "r3ta-research-pen", subtitle: "Research peptide", category: "Peptides", variants: one(135) },
  { title: "BPC157 & TB500", handle: "bpc157-tb500-vial", subtitle: "Vial", category: "Blends", variants: one(119) },
  { title: "R3TA Research Cartridge", handle: "r3ta-research-cartridge", subtitle: "Research peptide", category: "Peptides", variants: one(120) },
  { title: "GHK-Cu 50 mg / 100 mg — 3 mL Pre-Filled Research Cartridge", handle: "ghk-cu-research-cartridge", subtitle: "Pre-filled cartridge", category: "Peptides", variants: one(55) },
  { title: "SS-31 10 mg Premixed Research Cartridge", handle: "ss-31-research-cartridge", subtitle: "Vial", category: "Peptides", variants: one(50) },
  { title: "Syringes (20 pack)", handle: "syringes-20-pack", subtitle: "Research use only", category: "Equipment", variants: one(12) },
  { title: "Syringes (100 pack) – 1 mL, 30G", handle: "syringes-100-pack", subtitle: "Research use only", category: "Equipment", variants: one(35) },
]

/** Certificates of analysis already published on the live site. */
export const CERTIFICATES = [
  { lot_number: "R20260712", product_title: "R3TA", product_handle: "retatrutide-10mg", purity: "99", issued_at: "2026-10-23", lab: "Independent laboratory" },
  { lot_number: "TSM10/202606", product_title: "Tesamorelin 10mg", product_handle: "tesamorelin-10mg", purity: "99", issued_at: "2026-10-23", lab: "Independent laboratory" },
  { lot_number: "2510/202602", product_title: "SS-31", product_handle: "ss-31", purity: "99", issued_at: "2026-09-18", lab: "Analiza Bialek" },
  { lot_number: "BB20/202602", product_title: "BPC-157 + TB-500", product_handle: "wolverine-blend-10mg", purity: "99", issued_at: "2026-09-18", lab: "Analiza Bialek" },
  { lot_number: "RT/202602", product_title: "Retatrutide 10mg", product_handle: "retatrutide-10mg", purity: "99.87", issued_at: "2026-02-01", lab: "Independent laboratory" },
  { lot_number: "CP10/202602", product_title: "CJC-1295 no DAC + Ipamorelin", product_handle: "cjc-1295-no-dac-ipamorelin", purity: "99", issued_at: null, lab: "Independent laboratory" },
  { lot_number: "MS40/202602", product_title: "MOTS-C", product_handle: "mots-c", purity: "99.52", issued_at: null, lab: "Independent laboratory" },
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
