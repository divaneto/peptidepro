const eur = new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR" })

/** Medusa v2 amounts are in major units (38.99 = €38.99). */
export const money = (amount: number | null | undefined) => eur.format(Number(amount || 0))

export const date = (d: string | null | undefined) =>
  d ? new Date(d).toLocaleDateString("en-IE", { day: "2-digit", month: "short", year: "numeric" }) : "—"

export const normaliseLot = (lot: string) => String(lot || "").toUpperCase().replace(/[^A-Z0-9]/g, "")
