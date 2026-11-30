/** Shop-wide settings. Business details come from env so they can change without a code edit. */
export const SHOP = {
  name: "HPL Peptides",
  email: process.env.CONTACT_EMAIL || "lab@hplpeptides.ie",
  company: process.env.COMPANY_NAME || "HIM CONSULTING BG EOOD",
  companyId: process.env.COMPANY_ID || "UIC 207598214",
  siteUrl: process.env.SITE_URL || "https://hplpeptides.ie",
  minimumAge: 21,
}

export const BANK = {
  accountName: process.env.BANK_ACCOUNT_NAME || "",
  iban: process.env.BANK_IBAN || "",
  bic: process.env.BANK_BIC || "",
}

export const CATEGORIES = [
  { handle: "peptides", name: "Peptides" },
  { handle: "blends", name: "Blends" },
  { handle: "consumables", name: "Consumables" },
  { handle: "equipment", name: "Equipment" },
] as const

/** Products in the home page "Documented to the batch." row (as on the live site). */
export const FEATURED = ["bacteriostatic-water-10ml", "retatrutide-10mg", "wolverine-blend-10mg", "bpc-157"]
