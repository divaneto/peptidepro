import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { getCustomer } from "@/lib/auth"
import { ROUTES } from "@/lib/routes"
import { RegisterForm } from "@/components/live/account/RegisterForm"
import { AccountShell, BrandLink } from "@/components/live/account/form-styles"

export const metadata: Metadata = { title: "Create an account", robots: { index: false, follow: false } }

export default async function RegisterPage() {
  if (await getCustomer()) redirect(ROUTES.account)

  return (
    <AccountShell
      title="Create an account."
      footer={
        <>
          Already have one? <BrandLink href={ROUTES.login}>Sign in</BrandLink>
        </>
      }
    >
      <RegisterForm />
    </AccountShell>
  )
}
