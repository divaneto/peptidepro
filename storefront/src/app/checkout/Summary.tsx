import { money } from "@/lib/format"
import CartTotals from "./CartTotals"

type Line = { id: string; title: string; variant: string; quantity: number; total: number }

/** Order summary; totals come from the server-rendered cart via router.refresh(). */
export default function Summary({ lines }: { lines: Line[] }) {
  return (
    <aside className="card summary">
      <p className="eyebrow" style={{ marginBottom: 8 }}>Order summary</p>
      {lines.map((l) => (
        <div className="spread small" key={l.id} style={{ padding: "8px 0", alignItems: "center" }}>
          <span>{l.title}{l.variant && l.variant !== "Standard" ? ` · ${l.variant}` : ""} × {l.quantity}</span>
          <span className="mono">{money(l.total)}</span>
        </div>
      ))}
      <CartTotals />
    </aside>
  )
}
