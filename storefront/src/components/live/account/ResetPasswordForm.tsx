"use client"

import { useActionState } from "react"
import { resetPassword, type AccountFormState } from "@/lib/actions/account"
import { ROUTES } from "@/lib/routes"
import { BrandLink, buttonStyle, FormError, FormSuccess, inputStyle, labelStyle } from "./form-styles"

const initial: AccountFormState = {}

/** `email` is an addition to the live form: Medusa's reset link carries it next to the token. */
export function ResetPasswordForm({ token, email }: { token: string; email: string }) {
  const [state, action, pending] = useActionState(resetPassword, initial)

  if (state.success === "password-set") {
    return (
      <FormSuccess>
        <strong style={{ color: "var(--text-primary)" }}>Password set.</strong>
        <br />
        Sign in with your new password. <BrandLink href={ROUTES.login}>Sign in →</BrandLink>
      </FormSuccess>
    )
  }

  return (
    <form action={action} style={{ display: "grid", gap: 16 }}>
      <input type="hidden" name="token" value={token} />
      <input type="hidden" name="email" value={email} />
      {state.error ? <FormError>{state.error}</FormError> : null}
      <div>
        <label style={labelStyle} htmlFor="password">
          New password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          minLength={10}
          autoComplete="new-password"
          style={inputStyle}
        />
        <span style={{ display: "block", marginTop: 6, fontSize: "var(--text-micro)", color: "var(--text-muted)" }}>
          At least 10 characters.
        </span>
      </div>
      <button className="hpl-btn-primary" type="submit" disabled={pending} style={buttonStyle}>
        {pending ? "Saving…" : "Set new password"}
      </button>
    </form>
  )
}
