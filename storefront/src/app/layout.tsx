import type { Metadata, Viewport } from "next"
import Footer from "@/components/Footer"
import Header from "@/components/Header"
import ResearchGate from "@/components/ResearchGate"
import Ticker from "@/components/Ticker"
import { SHOP } from "@/lib/config"
import "./globals.css"

export const metadata: Metadata = {
  metadataBase: new URL(SHOP.siteUrl),
  title: { default: "Research peptides, documented to the lot · HPL Peptides", template: "%s · HPL Peptides" },
  description:
    "HPLC-tested research peptides with certificates published against every lot number. Dispatched from Ireland. For laboratory research use only.",
  icons: { icon: "/img/logo-icon.webp" },
  openGraph: { siteName: "HPL Peptides", type: "website", locale: "en_IE", images: ["/img/hero-poster.jpg"] },
}

export const viewport: Viewport = { themeColor: "#17102B" }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IE">
      <body>
        <a href="#hpl-main" className="skip-link">Skip to content</a>
        <Ticker />
        <Header />
        <main id="hpl-main">{children}</main>
        <Footer />
        <ResearchGate />
      </body>
    </html>
  )
}
