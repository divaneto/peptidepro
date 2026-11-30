import type { Metadata, Viewport } from "next"
import { cookies } from "next/headers"
import Script from "next/script"
import Announce from "@/components/live/Announce"
import CartDrawer from "@/components/live/CartDrawer"
import { PageLoaderClient } from "@/components/live/checkout/PageLoaderClient"
import { ResearcherVerification } from "@/components/live/checkout/ResearcherVerification"
import Footer from "@/components/live/Footer"
import { SiteNav } from "@/components/live/SiteNav"
import { getNavData } from "@/lib/catalog"
import { SHOP } from "@/lib/config"
import { cartCount } from "@/lib/data"
import { RESEARCHER_COOKIE } from "@/lib/routes"
import "./globals.css"

const TITLE = "Research peptides, documented to the lot · HPL Peptides"
const DESCRIPTION =
  "Every batch goes to an independent lab for HPLC testing. Each certificate is published against the lot number on your vial as the result returns. For laboratory research use only."

export const metadata: Metadata = {
  metadataBase: new URL(SHOP.siteUrl),
  title: { default: TITLE, template: "%s · HPL Peptides" },
  description: DESCRIPTION,
  robots: { index: true, follow: true },
  alternates: { canonical: "/" },
  formatDetection: { telephone: false, address: false, email: false },
  icons: { icon: "/img/logo-icon.webp" },
  openGraph: { title: TITLE, description: DESCRIPTION, siteName: "HPL Peptides", locale: "en_IE", type: "website" },
  twitter: { card: "summary", title: TITLE, description: DESCRIPTION },
}

export const viewport: Viewport = { themeColor: "#241A3F" }

/** Skips the intro animation before first paint when it has already played this session. */
const LOADER_BOOT =
  "try{if(matchMedia('(prefers-reduced-motion: reduce)').matches||sessionStorage.getItem('hpl-seen')==='1'){document.documentElement.setAttribute('data-hpl-loader','skip')}}catch(e){}"

// CookieYes consent banner, as on the live site. Set COOKIEYES_ID="" to disable.
const COOKIEYES_ID = process.env.COOKIEYES_ID ?? "820ecbb95c410b8cc1f3eaddf4bb9544"

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [nav, count, jar] = await Promise.all([
    getNavData().catch(() => ({ products: [], articles: [], lotKeys: [], productCount: 0 })),
    cartCount().catch(() => 0),
    cookies(),
  ])
  return (
    <html lang="en-IE" suppressHydrationWarning>
      <body>
        {COOKIEYES_ID && (
          <Script id="cookieyes" strategy="beforeInteractive" src={`https://cdn-cookieyes.com/client_data/${COOKIEYES_ID}/script.js`} />
        )}
        <a className="hpl-skip" href="#hpl-main">Skip to content</a>
        <script suppressHydrationWarning dangerouslySetInnerHTML={{ __html: LOADER_BOOT }} />
        <noscript>
          <style>{"[data-loader]{display:none !important}"}</style>
        </noscript>
        <PageLoaderClient />
        <ResearcherVerification initiallyVerified={jar.get(RESEARCHER_COOKIE)?.value === "1"} />
        <Announce />
        <SiteNav alwaysSolid products={nav.products} articles={nav.articles} cartCount={count} lotKeys={nav.lotKeys} productCount={nav.productCount} />
        <div id="hpl-main" tabIndex={-1} />
        <main>{children}</main>
        <Footer />
        <CartDrawer />
      </body>
    </html>
  )
}
