import type { Metadata } from "next"
import { ROUTES } from "@/lib/routes"
import { ResetPasswordForm } from "@/components/live/account/ResetPasswordForm"
import { AccountShell, BrandLink, FormError } from "@/components/live/account/form-styles"

export const metadata: Metadata = { title: "Set a new password", robots: { index: false, follow: false } }

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? ""

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string | string[]; email?: string | string[] }>
}) {
  const sp = await searchParams
  const token = first(sp.token)
  const email = first(sp.email)
  const valid = Boolean(token && email)

  return (
    <AccountShell
      title="Set a new password."
      intro={valid ? "Choose a new password for your account." : undefined}
      footer={<BrandLink href={valid ? ROUTES.login : ROUTES.forgotPassword}>{valid ? "Back to sign in" : "Request a new link"}</BrandLink>}
    >
      {valid ? (
        <ResetPasswordForm token={token} email={email} />
      ) : (
        <div style={{ marginBottom: -16 }}>
          <FormError>This link is incomplete or has expired. Request a new one and use the newest email we send.</FormError>
        </div>
      )}
    </AccountShell>
  )
}
