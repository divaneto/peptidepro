/**
 * Branded vial illustration used where no product photo exists yet
 * (product photos can be uploaded per product in the Medusa admin).
 */
export default function Vial({ name, strength, purity }: { name: string; strength?: string | null; purity?: string | null }) {
  const label = name.length > 16 ? name.slice(0, 15) + "…" : name
  return (
    <svg viewBox="0 0 120 200" role="img" aria-label={`${name} vial`}>
      <defs>
        <linearGradient id="glass" x1="0" x2="1">
          <stop offset="0" stopColor="#E9E6F3" /><stop offset=".5" stopColor="#FFFFFF" /><stop offset="1" stopColor="#DCD7EC" />
        </linearGradient>
        <linearGradient id="cap" x1="0" x2="1">
          <stop offset="0" stopColor="#3D2F8F" /><stop offset=".45" stopColor="#6344D9" /><stop offset="1" stopColor="#33255C" />
        </linearGradient>
      </defs>
      <rect x="30" y="6" width="60" height="26" rx="6" fill="url(#cap)" />
      <rect x="34" y="30" width="52" height="16" rx="3" fill="#C9C9D2" />
      <path d="M38 46h44v8c8 4 12 10 12 18v108a12 12 0 0 1-12 12H38a12 12 0 0 1-12-12V72c0-8 4-14 12-18v-8Z" fill="url(#glass)" stroke="#D3CEE6" />
      <rect x="26" y="88" width="68" height="84" fill="#FFFFFF" />
      <rect x="26" y="88" width="68" height="10" fill="#4B32A8" />
      <text x="60" y="95.5" textAnchor="middle" fontSize="5" fill="#fff" fontFamily="IBM Plex Mono, monospace" letterSpacing=".6">RESEARCH USE ONLY</text>
      <text x="60" y="115" textAnchor="middle" fontSize="13" fontWeight="700" fill="#17102B" fontFamily="Inter, sans-serif">HPL</text>
      <text x="60" y="124" textAnchor="middle" fontSize="7" fill="#4B32A8" fontFamily="Inter, sans-serif">Peptides</text>
      <rect x="32" y="130" width="56" height="12" rx="2" fill="none" stroke="#17102B" strokeWidth=".8" />
      <text x="60" y="138.6" textAnchor="middle" fontSize="6.4" fill="#17102B" fontFamily="Inter, sans-serif">{label}</text>
      {strength && <><rect x="46" y="145" width="28" height="9" rx="2" fill="#4B32A8" /><text x="60" y="151.5" textAnchor="middle" fontSize="5.5" fill="#fff" fontFamily="IBM Plex Mono, monospace">{strength}</text></>}
      {purity && <text x="60" y="162" textAnchor="middle" fontSize="4.8" fill="#5A5370" fontFamily="IBM Plex Mono, monospace">{purity}% PURITY</text>}
      <rect x="26" y="165" width="68" height="7" fill="#4B32A8" />
    </svg>
  )
}
