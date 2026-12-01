import type { Metadata } from "next"
import Link from "next/link"
import { BTN_OUTLINE, PageShell } from "@/components/live/shop"
import { sdk } from "@/lib/medusa"
import { ROUTES } from "@/lib/routes"

export const metadata: Metadata = { title: "Unsubscribed", robots: { index: false, follow: false } }
export const dynamic = "force-dynamic"

/** One-click newsletter unsubscribe (link in every newsletter email). */
export default async function UnsubscribePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  await sdk.client.fetch("/store/newsletter/unsubscribe", { method: "POST", body: { token } }).catch(() => undefined)
  return (
    <PageShell eyebrow="NEWSLETTER" title="You’re unsubscribed." intro="You won’t receive batch releases or offers from us any more. Order emails are not affected.">
      <div style={{ marginTop: 28 }}>
        <Link className="hpl-btn-outline" style={BTN_OUTLINE} href={ROUTES.home}>Back to the site</Link>
      </div>
    </PageShell>
  )
}
