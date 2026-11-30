import type { ReactNode } from "react"

/** A label/value row ("SIZE" / "10 mg"). Used by spec, COA and terms lists. */
export type KV = { k: string; v: string }

/** One strength option under the add-to-basket button. */
export type SizeOption = {
  /** Variant id (React key only). */
  id: string
  /** e.g. "5 mg" */
  label: string
  /** Pre-formatted price, e.g. "€22.99" */
  price: string
  /** e.g. "/products/bpc-157?size=5" */
  href: string
  selected: boolean
  inStock: boolean
}

export type AddToCartFormProps = {
  /** Selected variant, posted as form field `variantId`. */
  variantId: string
  /** Pre-formatted price of the selected variant, e.g. "€38.99". */
  price: string
  inStock: boolean
  /** All variants; the STRENGTH picker renders only when there is more than one. */
  sizes: SizeOption[]
  /** Shown in the mobile buy bar. */
  productName: string
}

export type ResearchRef = { text: string; url: string | null }

export type ProductTabsProps = {
  /**
   * The live site passes the product description as an HTML string (an RSC text row)
   * rendered with dangerouslySetInnerHTML inside `div.hpl-prose`. A React node is also
   * accepted and is rendered inside the same div. Falsy → the prose block is omitted.
   */
  description: string | ReactNode | null
  /** Spec table in the About tab. */
  spec: KV[]
  /** Certificate rows, or null when no COA is published (→ "CERTIFICATE PENDING" card). */
  coa: KV[] | null
  lotNumber: string | null
  /** e.g. "/coa-library?lot=R20260712" (ROUTES.coaLot), or null. */
  coaHref: string | null
  /** The Research tab is only rendered when this is non-empty. */
  research: ResearchRef[]
  terms: KV[]
  /** Replaces the live `imageKey` (ROUTES.media(imageKey)). Full image URL or null. */
  imageUrl: string | null
}

export type ShotPanelProps = {
  productName: string
  /** Replaces `imageKey`. Full URL of the main product photo, or null ("No image yet"). */
  imageUrl: string | null
  /** Replaces `galleryKeys`. Full URLs of extra detail shots. */
  galleryUrls: string[]
  coa: KV[] | null
  lotNumber: string | null
  /** Replaces `coaFileKey`. Full URL of the certificate PDF, or null. */
  coaFileUrl: string | null
  /** e.g. "Independent laboratory"; upper-cased under the lot number. */
  testingLab: string | null
}
