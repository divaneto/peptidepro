const ITEMS = [
  "For laboratory research use only. Not for human or veterinary use.",
  "Official store — we sell through this site only.",
  "Every batch sent for independent HPLC testing.",
  "Certificates published against the lot number as results return.",
  "Tracked dispatch from Ireland.",
]

export default function Ticker() {
  const items = [...ITEMS, ...ITEMS]
  return (
    <div className="ticker" aria-label="Notices">
      <div className="ticker-track">{items.map((t, i) => <span key={i} aria-hidden={i >= ITEMS.length}>{t}</span>)}</div>
    </div>
  )
}
