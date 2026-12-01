/** Shapes shared by server actions and the client components ported from the live site. */

export type CartLine = {
  variantId: string
  lineId: string
  quantity: number
  name: string
  compoundClass: string | null
  slug: string
  sizeMg: string | null
  purityPct: string | null
  lotNumber: string | null
  /** Full image URL, or null when the product has no photo. */
  imageUrl: string | null
  stockRemaining: number | null
  lineTotalCents: number
}

export type CartView = {
  lines: CartLine[]
  itemCount: number
  subtotalCents: number
}

/** Generic useActionState state for forms. */
export type FormState = {
  ok?: boolean
  error?: string
  message?: string
  fieldErrors?: Record<string, string>
  values?: Record<string, string>
}

export type AddToCartState = { added?: boolean; error?: string }
