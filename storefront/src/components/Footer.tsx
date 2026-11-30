import Link from "next/link"
import { SHOP } from "@/lib/config"

const COLS: [string, [string, string][]][] = [
  ["Products", [["All compounds", "/products"], ["Peptides", "/products?category=peptides"], ["Blends", "/products?category=blends"], ["Consumables", "/products?category=consumables"]]],
  ["Learn", [["Guides", "/learn"], ["COA library", "/coa-library"], ["Help", "/help"]]],
  ["Company", [["Testing", "/coa-library"], ["Research use policy", "/legal/research-use-policy"], ["Contact", "/contact"]]],
  ["Support", [["Shipping", "/legal/shipping"], ["FAQ", "/help"], ["Email us", `mailto:${SHOP.email}`]]],
  ["Legal", [["Terms of sale", "/legal/terms"], ["Privacy", "/legal/privacy"], ["Cookies", "/legal/cookies"]]],
]

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="wordmark" aria-hidden="true">HPL Peptides</div>
        <div className="footer-cols">
          {COLS.map(([title, links]) => (
            <div key={title}>
              <h4>{title}</h4>
              {links.map(([label, href]) => <Link key={label} href={href}>{label}</Link>)}
            </div>
          ))}
        </div>
        <div className="footer-legal">
          <p>{SHOP.company} © {new Date().getFullYear()} · {SHOP.companyId}</p>
          <p>
            All products listed on this site are sold strictly for laboratory research use only. They are not medicines,
            not dietary supplements, and are not for human or veterinary use, ingestion, or administration of any kind.
            By ordering you confirm you are a qualified researcher purchasing for in-vitro study.
          </p>
        </div>
      </div>
    </footer>
  )
}
