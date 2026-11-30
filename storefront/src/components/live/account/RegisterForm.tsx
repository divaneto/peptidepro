"use client"

import { useActionState } from "react"
import { register, type AccountFormState } from "@/lib/actions/account"
import { buttonStyle, FormError, FormSuccess, inputStyle, labelStyle } from "./form-styles"

const initial: AccountFormState = {}

export function RegisterForm() {
  const [state, action, pending] = useActionState(register, initial)

  if (state.success === "check-email") {
    return (
      <FormSuccess>
        <strong style={{ color: "var(--text-primary)" }}>Check your email.</strong>
        <br />
        If that address can have an account, we have sent it a link to confirm it. The link is valid for 24 hours.
      </FormSuccess>
    )
  }

  return (
    <form action={action} style={{ display: "grid", gap: 16 }}>
      {state.error ? <FormError>{state.error}</FormError> : null}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <div>
          <label style={labelStyle} htmlFor="firstName">
            First name
          </label>
          <input
            id="firstName"
            name="firstName"
            autoComplete="given-name"
            defaultValue={state.values?.firstName ?? ""}
            style={inputStyle}
          />
        </div>
        <div>
          <label style={labelStyle} htmlFor="lastName">
            Last name
          </label>
          <input
            id="lastName"
            name="lastName"
            autoComplete="family-name"
            defaultValue={state.values?.lastName ?? ""}
            style={inputStyle}
          />
        </div>
      </div>
      <div>
        <label style={labelStyle} htmlFor="email">
          Email address
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          defaultValue={state.values?.email ?? ""}
          style={inputStyle}
        />
      </div>
      <div>
        <label style={labelStyle} htmlFor="password">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          minLength={10}
          autoComplete="new-password"
          style={inputStyle}
          aria-describedby="password-hint"
        />
        <span
          id="password-hint"
          style={{ display: "block", marginTop: 6, fontSize: "var(--text-micro)", color: "var(--text-muted)" }}
        >
          At least 10 characters. A short phrase works well — there are no symbol requirements.
        </span>
      </div>
      <button className="hpl-btn-primary" type="submit" disabled={pending} style={buttonStyle}>
        {pending ? "Creating account…" : "Create account"}
      </button>
      <p style={{ margin: 0, fontSize: "var(--text-micro)", lineHeight: 1.6, color: "var(--text-muted)" }}>
        An account is optional — you can check out as a guest. It exists so you can see your order history and reuse a
        delivery address.
      </p>
    </form>
  )
}
