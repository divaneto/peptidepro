"use client"

import { useActionState } from "react"
import { saveAddress, updateDetails } from "@/lib/actions/profile"
import type { FormState } from "@/lib/types"
import { BTN_PRIMARY } from "@/components/live/shop"

type Fields = Record<string, string>

function Row({ name, label, value, required = true, span = 1, type = "text", auto }: { name: string; label: string; value?: string; required?: boolean; span?: 1 | 2; type?: string; auto?: string }) {
  return (
    <p className={`form-row hpl-span-${span}`}>
      <label htmlFor={name}>{label}{required ? <abbr className="required" title="required"> *</abbr> : null}</label>
      <input id={name} name={name} type={type} defaultValue={value || ""} required={required} autoComplete={auto} />
    </p>
  )
}

function Status({ state }: { state: FormState }) {
  if (state.error) return <div className="hpl-notices"><div className="woocommerce-error" role="alert">{state.error}</div></div>
  if (state.message) return <div className="hpl-notices"><div className="woocommerce-message" role="status">{state.message}</div></div>
  return null
}

const GRID = { display: "grid", gridTemplateColumns: "repeat(2,minmax(0,1fr))", gap: 16, maxWidth: 640 } as const

export function DetailsForm({ v }: { v: Fields }) {
  const [state, action, pending] = useActionState(updateDetails, {})
  return (
    <form action={action}>
      <div className="hpl-fields" style={GRID}>
        <Row name="first_name" label="First name" value={v.first_name} auto="given-name" />
        <Row name="last_name" label="Last name" value={v.last_name} auto="family-name" />
        <Row name="email" label="Email address (cannot be changed here)" value={v.email} type="email" span={2} required={false} />
        <Row name="phone" label="Phone (optional)" value={v.phone} type="tel" span={2} required={false} auto="tel" />
      </div>
      <button className="hpl-btn-primary" style={{ ...BTN_PRIMARY, marginTop: 20 }} disabled={pending}>{pending ? "Saving…" : "Save details"}</button>
      <Status state={state} />
    </form>
  )
}

export function AddressForm({ v, countries }: { v: Fields; countries: { code: string; name: string }[] }) {
  const [state, action, pending] = useActionState(saveAddress, {})
  return (
    <form action={action}>
      <div className="hpl-fields" style={GRID}>
        <Row name="first_name" label="First name" value={v.first_name} auto="given-name" />
        <Row name="last_name" label="Last name" value={v.last_name} auto="family-name" />
        <Row name="company" label="Company or institution (optional)" value={v.company} span={2} required={false} auto="organization" />
        <Row name="address_1" label="Street address" value={v.address_1} span={2} auto="address-line1" />
        <Row name="address_2" label="Apartment, unit, etc. (optional)" value={v.address_2} span={2} required={false} auto="address-line2" />
        <Row name="city" label="Town / city" value={v.city} auto="address-level2" />
        <Row name="province" label="County (optional)" value={v.province} required={false} auto="address-level1" />
        <Row name="postal_code" label="Eircode / postcode" value={v.postal_code} auto="postal-code" />
        <p className="form-row hpl-span-1">
          <label htmlFor="country_code">Country <abbr className="required" title="required">*</abbr></label>
          <select id="country_code" name="country_code" defaultValue={v.country_code || "ie"}>
            {countries.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
          </select>
        </p>
        <Row name="phone" label="Phone (optional)" value={v.phone} type="tel" span={2} required={false} auto="tel" />
      </div>
      <button className="hpl-btn-primary" style={{ ...BTN_PRIMARY, marginTop: 20 }} disabled={pending}>{pending ? "Saving…" : "Save address"}</button>
      <Status state={state} />
    </form>
  )
}
