import Link from "next/link"
import { cartCount } from "@/lib/data"
import { BagIcon, SearchIcon } from "./Icons"

export default async function Header() {
  const count = await cartCount().catch(() => 0)
  return (
    <header className="site-header">
      <div className="header-bar">
        <Link href="/" className="logo" aria-label="HPL Peptides home">
          <img src="/img/logo-lockup.webp" alt="HPL Peptides" width={140} height={30} />
        </Link>
        <nav className="nav" aria-label="Main">
          <Link href="/products">Products</Link>
          <Link href="/learn">Learn</Link>
          <Link href="/coa-library">COAs</Link>
        </nav>
        <div className="header-actions">
          <Link href="/products#search" className="icon-btn" aria-label="Search products"><SearchIcon /></Link>
          <Link href="/cart" className="icon-btn" aria-label={`Basket, ${count} items`}>
            <BagIcon /><span className="cart-count">{count}</span>
          </Link>
        </div>
      </div>
    </header>
  )
}
