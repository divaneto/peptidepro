"use client"

import { useRouter } from "next/navigation"
import { ROUTES } from "@/lib/routes"

/** Sort options, in the live site's order. */
export const SORT_OPTIONS = {
  default: "Certified first",
  name: "Name A–Z",
  "price-asc": "Price, low to high",
  "price-desc": "Price, high to low",
  purity: "Purity, high to low",
} as const

export type SortKey = keyof typeof SORT_OPTIONS

export type SortSelectProps = {
  /** Current sort key ("default" when none is set). */
  sort: string
  /** Active category filter, kept when the sort changes. */
  category?: string | null
}

/** Product listing sort control (live bundle module 2346). */
export function SortSelect({ sort, category }: SortSelectProps) {
  const router = useRouter()
  return (
    <form
      method="get"
      action={ROUTES.products}
      style={{
        display: "flex",
        alignItems: "center",
        gap: 8,
        fontSize: "var(--text-caption)",
        color: "var(--text-secondary)",
      }}
    >
      {category ? <input type="hidden" name="category" value={category} /> : null}
      <label htmlFor="hpl-sort">Sort</label>
      <select
        id="hpl-sort"
        name="sort"
        defaultValue={sort}
        onChange={(e) => {
          const params = new URLSearchParams()
          if (category) params.set("category", category)
          if (e.target.value !== "default") params.set("sort", e.target.value)
          const qs = params.toString()
          router.push(qs ? `${ROUTES.products}?${qs}` : ROUTES.products)
        }}
        style={{
          height: 44,
          padding: "0 12px",
          borderRadius: 8,
          border: "1px solid var(--border-light)",
          background: "var(--surface)",
          color: "var(--text-primary)",
          fontFamily: "var(--font-sans)",
          fontSize: "var(--text-small)",
          cursor: "pointer",
        }}
      >
        {Object.entries(SORT_OPTIONS).map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </select>
      <noscript>
        <button
          type="submit"
          style={{
            height: 44,
            padding: "0 14px",
            borderRadius: 8,
            border: "1px solid var(--border-light)",
            background: "var(--surface)",
            color: "var(--text-primary)",
            fontSize: "var(--text-small)",
            cursor: "pointer",
          }}
        >
          Apply
        </button>
      </noscript>
    </form>
  )
}

export default SortSelect
