"use client"

import { useActionState } from "react"
import { signIn, type AccountFormState } from "@/lib/actions/account"
import { buttonStyle, FormError, inputStyle, labelStyle } from "./form-styles"

const initial: AccountFormState = {}

export function LoginForm({ next }: { next?: string }) {
  const [state, action, pending] = useActionState(signIn, initial)
  return (
    <form action={action} style={{ display: "grid", gap: 16 }}>
      {next ? <input type="hidden" name="next" value={next} /> : null}
      {state.error ? <FormError>{state.error}</FormError> : null}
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
        <input id="password" name="password" type="password" required autoComplete="current-password" style={inputStyle} />
      </div>
      <button className="hpl-btn-primary" type="submit" disabled={pending} style={buttonStyle}>
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  )
}
