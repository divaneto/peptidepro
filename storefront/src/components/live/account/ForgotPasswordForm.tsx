"use client"

import { useActionState } from "react"
import { requestPasswordReset, type AccountFormState } from "@/lib/actions/account"
import { buttonStyle, FormError, FormSuccess, inputStyle, labelStyle } from "./form-styles"

const initial: AccountFormState = {}

export function ForgotPasswordForm() {
  const [state, action, pending] = useActionState(requestPasswordReset, initial)

  if (state.success === "check-email") {
    return (
      <FormSuccess>
        <strong style={{ color: "var(--text-primary)" }}>Check your email.</strong>
        <br />
        If that address has an account, we have sent it a link to set a new password. The link is valid for one hour.
      </FormSuccess>
    )
  }

  return (
    <form action={action} style={{ display: "grid", gap: 16 }}>
      {state.error ? <FormError>{state.error}</FormError> : null}
      <div>
        <label style={labelStyle} htmlFor="email">
          Email address
        </label>
        <input id="email" name="email" type="email" required autoComplete="email" style={inputStyle} />
      </div>
      <button className="hpl-btn-primary" type="submit" disabled={pending} style={buttonStyle}>
        {pending ? "Sending…" : "Email me a link"}
      </button>
    </form>
  )
}
