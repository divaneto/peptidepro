"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useTransition } from "react"
import Vial from "@/components/Vial"
import { updateQuantity } from "@/lib/actions"
import { money } from "@/lib/format"

type Line = { id: string; title: string; variant: string; quantity: number; unit: number; total: number; handle: string }

export default function CartLines({ lines }: { lines: Line[] }) {
  const router = useRouter()
  const [pending, start] = useTransition()
  const set = (id: string, q: number) => start(async () => { await updateQuantity(id, q); router.refresh() })
  return (
    <div style={{ opacity: pending ? 0.6 : 1 }}>
      {lines.map((l) => (
        <div className="line" key={l.id}>
          <div className="vial-frame"><Vial name={l.title} /></div>
          <div>
            <Link href={`/products/${l.handle}`} style={{ fontWeight: 500 }}>{l.title}</Link>
            <p className="caption secondary mono">{l.variant !== "Standard" ? l.variant : ""} {money(l.unit)} each</p>
            <div className="row" style={{ marginTop: 8 }}>
              <div className="qty">
                <button aria-label="Decrease quantity" onClick={() => set(l.id, l.quantity - 1)}>−</button>
                <span>{l.quantity}</span>
                <button aria-label="Increase quantity" onClick={() => set(l.id, l.quantity + 1)}>+</button>
              </div>
              <button className="btn-ghost caption secondary" style={{ border: 0, background: "none", cursor: "pointer" }} onClick={() => set(l.id, 0)}>Remove</button>
            </div>
          </div>
          <span className="mono">{money(l.total)}</span>
        </div>
      ))}
    </div>
  )
}
