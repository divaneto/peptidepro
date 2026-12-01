import type { Metadata } from "next"
import { ROUTES } from "@/lib/routes"
import { ForgotPasswordForm } from "@/components/live/account/ForgotPasswordForm"
import { AccountShell, BrandLink } from "@/components/live/account/form-styles"

export const metadata: Metadata = { title: "Reset your password", robots: { index: false, follow: false } }

export default function ForgotPasswordPage() {
  return (
    <AccountShell
      title="Reset your password."
      intro="We will email you a link to set a new one."
      footer={<BrandLink href={ROUTES.login}>Back to sign in</BrandLink>}
    >
      <ForgotPasswordForm />
    </AccountShell>
  )
}
