import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { getCustomer } from "@/lib/auth"
import { ROUTES } from "@/lib/routes"
import { LoginForm } from "@/components/live/account/LoginForm"
import { AccountShell, BrandLink } from "@/components/live/account/form-styles"

export const metadata: Metadata = { title: "Sign in", robots: { index: false, follow: false } }

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string | string[] }> }) {
  const sp = await searchParams
  const raw = Array.isArray(sp.next) ? sp.next[0] : sp.next
  const next = raw && raw.startsWith("/") && !raw.startsWith("//") && !raw.startsWith("/\\") ? raw : undefined

  if (await getCustomer()) redirect(next ?? ROUTES.account)

  return (
    <AccountShell
      title="Sign in."
      intro="An account is optional — you can always check out as a guest."
      footer={
        <>
          <BrandLink href={ROUTES.forgotPassword}>Forgot your password?</BrandLink>
          <span style={{ margin: "0 8px", color: "var(--border-accent)" }}>·</span>
          <BrandLink href={ROUTES.register}>Create an account</BrandLink>
        </>
      }
    >
      <LoginForm next={next} />
    </AccountShell>
  )
}
