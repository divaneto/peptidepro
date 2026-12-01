"use client"

import { Elements, PaymentElement, useElements, useStripe } from "@stripe/react-stripe-js"
import { loadStripe, type Stripe } from "@stripe/stripe-js"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useMemo, useState, useTransition } from "react"
import { BTN_OUTLINE, BTN_PRIMARY, EYEBROW, Notice } from "@/components/live/shop"
import { applyPromo, chooseShipping, placeOrder, preparePayment, removePromo, saveDetails, type CheckoutDetails } from "@/lib/actions/checkout"
import { RESEARCH_DETAIL, RESEARCH_STATEMENT, ROUTES } from "@/lib/routes"

type Option = { id: string; name: string; description: string; amount: number }

const STRIPE = "pp_stripe_stripe"
const BANK = "pp_system_default"
let stripePromise: Promise<Stripe | null> | null = null
const eur = (n: number) => new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR" }).format(n)

const STEP_TITLE = { fontSize: "var(--text-step-title)", fontWeight: "var(--weight-medium)", letterSpacing: "var(--tracking-title)", margin: "0 0 16px", display: "flex", alignItems: "baseline", gap: 12 } as const
const STEP_NUM = { ...EYEBROW, letterSpacing: "0.06em" } as const
const SECTION = { padding: "28px 0", borderTop: "1px solid var(--border-light)" } as const
const OPTION = { display: "flex", alignItems: "center", gap: 14, padding: "16px 18px", border: "1px solid var(--border-light)", borderRadius: "var(--radius-md)", background: "var(--surface)", cursor: "pointer" } as const
const RADIO = { width: 18, height: 18, borderRadius: "50%", display: "grid", placeItems: "center", flex: "none" } as const
const RADIO_DOT = { width: 6, height: 6, borderRadius: "50%" } as const

function Radio() {
  return <span className="hpl-radio" aria-hidden="true" style={RADIO}><span style={RADIO_DOT} /></span>
}

export default function Checkout(props: {
  countries: { code: string; name: string }[]
  providers: string[]
  stripeKey: string
  appliedCodes: string[]
  initial: CheckoutDetails
}) {
  const router = useRouter()
  const [d, setD] = useState<CheckoutDetails>(props.initial)
  const [options, setOptions] = useState<Option[] | null>(null)
  const [shipping, setShipping] = useState<string | null>(null)
  const [age, setAge] = useState(false)
  const [research, setResearch] = useState(false)
  const cardAvailable = props.providers.includes(STRIPE) && !!props.stripeKey
  const bankAvailable = props.providers.includes(BANK)
  const [provider, setProvider] = useState(bankAvailable ? BANK : STRIPE)
  const [clientSecret, setClientSecret] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [code, setCode] = useState("")
  const [codeMsg, setCodeMsg] = useState<string | null>(null)
  const [pending, start] = useTransition()
  const stripe = useMemo(() => (cardAvailable ? (stripePromise ??= loadStripe(props.stripeKey)) : null), [cardAvailable, props.stripeKey])

  const set = (k: keyof CheckoutDetails) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setD({ ...d, [k]: e.target.value })
    setOptions(null); setShipping(null); setClientSecret(null)
  }

  const submitDetails = (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    start(async () => {
      const r = await saveDetails(d)
      if (!r.ok) return setError(r.error)
      setOptions(r.options)
      if (!r.options.length) setError("We can’t deliver to that address. Please check the country.")
      else pickShipping(r.options[0].id)
    })
  }

  const pickShipping = (id: string) => {
    const previous = shipping
    setError(null); setClientSecret(null); setShipping(id)
    start(async () => {
      const r = await chooseShipping(id)
      if (!r.ok) { setShipping(previous); return setError(r.error) }
      router.refresh()
    })
  }

  const coupon = (apply: boolean, c = code) =>
    start(async () => {
      setCodeMsg(null)
      const r = apply ? await applyPromo(c) : await removePromo(c)
      if (!r.ok) return setCodeMsg(r.error)
      setCode(""); setClientSecret(null)
      router.refresh()
    })

  const continueToPayment = () => {
    setError(null)
    start(async () => {
      const r = await preparePayment(provider, { age, research })
      if (!r.ok) return setError(r.error)
      if (provider === BANK) {
        const res = await placeOrder()
        if (res && !res.ok) setError(res.error)
      } else {
        setClientSecret(r.clientSecret)
      }
    })
  }

  const field = (k: keyof CheckoutDetails, label: string, o: { required?: boolean; type?: string; auto?: string; span?: 1 | 2 } = {}) => (
    <p className={`form-row hpl-span-${o.span ?? 1}`}>
      <label htmlFor={k}>{label}{o.required === false ? null : <abbr className="required" title="required"> *</abbr>}</label>
      <input id={k} name={k} type={o.type || "text"} value={d[k] || ""} onChange={set(k)} required={o.required !== false} autoComplete={o.auto} />
    </p>
  )

  return (
    <div className="woocommerce-checkout">
      {error && <Notice kind="error">{error}</Notice>}

      <form onSubmit={submitDetails} style={{ ...SECTION, borderTop: "none", paddingTop: error ? 24 : 0 }}>
        <h2 style={STEP_TITLE}><span style={STEP_NUM}>01</span>Contact and delivery</h2>
        <div className="hpl-fields" style={{ display: "grid", gridTemplateColumns: "repeat(2,minmax(0,1fr))", gap: "16px" }}>
          {field("email", "Email address", { type: "email", auto: "email", span: 2 })}
          {field("first_name", "First name", { auto: "given-name" })}
          {field("last_name", "Last name", { auto: "family-name" })}
          {field("company", "Company or institution (optional)", { required: false, auto: "organization", span: 2 })}
          {field("address_1", "Street address", { auto: "address-line1", span: 2 })}
          {field("address_2", "Apartment, unit, etc. (optional)", { required: false, auto: "address-line2", span: 2 })}
          {field("city", "Town / city", { auto: "address-level2" })}
          {field("province", "County (optional)", { required: false, auto: "address-level1" })}
          {field("postal_code", "Eircode / postcode", { auto: "postal-code" })}
          <p className="form-row hpl-span-1">
            <label htmlFor="country_code">Country <abbr className="required" title="required">*</abbr></label>
            <select id="country_code" value={d.country_code} onChange={set("country_code")} autoComplete="country">
              {props.countries.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
            </select>
          </p>
          {field("phone", "Phone (for the courier, optional)", { required: false, type: "tel", auto: "tel", span: 2 })}
        </div>
        <button className="hpl-btn-outline" style={{ ...BTN_OUTLINE, marginTop: 20 }} disabled={pending}>
          {options ? "Update delivery options" : "Continue to delivery"}
        </button>
      </form>

      {options && options.length > 0 && (
        <section style={SECTION}>
          <h2 style={STEP_TITLE}><span style={STEP_NUM}>02</span>Delivery</h2>
          <div style={{ display: "grid", gap: 10 }}>
            {options.map((o) => (
              <label key={o.id} data-shipping-option style={OPTION}>
                <input type="radio" name="shipping" checked={shipping === o.id} onChange={() => pickShipping(o.id)} style={{ position: "absolute", opacity: 0, pointerEvents: "none" }} />
                <Radio />
                <span style={{ flex: 1 }}>
                  <span style={{ display: "block", fontSize: "var(--text-small)", fontWeight: "var(--weight-medium)" }}>{o.name}</span>
                  <span style={{ display: "block", fontSize: "var(--text-caption)", color: "var(--text-secondary)", marginTop: 2 }}>{o.description}</span>
                </span>
                <span style={{ fontFamily: "var(--font-mono)", fontSize: "var(--text-small)" }}>{o.amount === 0 ? "Free" : eur(o.amount)}</span>
              </label>
            ))}
          </div>
          <details className="hpl-coupon" style={{ marginTop: 18 }}>
            <summary style={{ cursor: "pointer", fontSize: "var(--text-small)", color: "var(--text-secondary)" }}>Have a discount code?</summary>
            <div style={{ display: "flex", gap: 8, marginTop: 12 }} className="hpl-fields">
              <input aria-label="Discount code" value={code} onChange={(e) => setCode(e.target.value)} placeholder="e.g. WELCOME10" style={{ flex: 1, fontFamily: "var(--font-mono)" }} />
              <button type="button" className="hpl-btn-outline" style={BTN_OUTLINE} disabled={pending || !code.trim()} onClick={() => coupon(true)}>Apply</button>
            </div>
            {codeMsg && <span className="hpl-error-text">{codeMsg}</span>}
          </details>
          {props.appliedCodes.length > 0 && (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 12 }}>
              {props.appliedCodes.map((c) => (
                <span key={c} className="hpl-chip-save" style={{ display: "inline-flex", alignItems: "center", gap: 8, height: 32, padding: "0 12px", borderRadius: "var(--radius-pill)", fontFamily: "var(--font-mono)", fontSize: "var(--text-caption)" }}>
                  {c}
                  <button type="button" aria-label={`Remove ${c}`} onClick={() => coupon(false, c)} style={{ background: "none", border: "none", cursor: "pointer", color: "inherit", padding: 0 }}>×</button>
                </span>
              ))}
            </div>
          )}
        </section>
      )}

      {shipping && (
        <section style={SECTION} id="payment">
          <h2 style={STEP_TITLE}><span style={STEP_NUM}>03</span>Declaration and payment</h2>
          <div className="hpl-ruo-box" style={{ borderRadius: "var(--radius-md)", padding: "16px 18px", display: "grid", gap: 12 }}>
            <label className="hpl-research-choice" style={{ display: "flex", gap: 12, alignItems: "flex-start", fontSize: "var(--text-small)" }}>
              <input type="checkbox" required checked={age} onChange={(e) => { setAge(e.target.checked); setClientSecret(null) }} />
              <span>I am at least <strong>21 years of age</strong>.</span>
            </label>
            <label className="hpl-research-choice" style={{ display: "flex", gap: 12, alignItems: "flex-start", fontSize: "var(--text-small)" }}>
              <input type="checkbox" required checked={research} onChange={(e) => { setResearch(e.target.checked); setClientSecret(null) }} />
              <span><strong>{RESEARCH_STATEMENT}</strong> {RESEARCH_DETAIL}</span>
            </label>
          </div>

          <ul className="payment_methods">
            {bankAvailable && (
              <li>
                <label style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }}>
                  <input type="radio" name="payment" checked={provider === BANK} onChange={() => { setProvider(BANK); setClientSecret(null) }} />
                  Direct bank transfer
                </label>
                {provider === BANK && (
                  <div className="payment_box">Place your order and we email our bank details with your order reference. Your order is dispatched the next working day after the funds clear in our account.</div>
                )}
              </li>
            )}
            {cardAvailable && (
              <li>
                <label style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }}>
                  <input type="radio" name="payment" checked={provider === STRIPE} onChange={() => { setProvider(STRIPE); setClientSecret(null) }} />
                  Card
                </label>
                {provider === STRIPE && <div className="payment_box">Visa, Mastercard, Amex, Apple Pay and Google Pay, processed by Stripe. We never see your card details.</div>}
              </li>
            )}
          </ul>

          <p className="woocommerce-terms-and-conditions-wrapper" style={{ margin: "14px 0 0" }}>
            By placing your order you accept the <Link href={ROUTES.terms} style={{ textDecoration: "underline" }}>terms of sale</Link> and the <Link href={ROUTES.researchUsePolicy} style={{ textDecoration: "underline" }}>research use policy</Link>.
          </p>

          {provider === STRIPE && clientSecret && stripe ? (
            <Elements stripe={stripe} options={{ clientSecret, appearance: { theme: "stripe", variables: { colorPrimary: "#4B32A8", fontFamily: "Inter, system-ui, sans-serif", borderRadius: "8px" } } }}>
              <CardPayment onError={setError} />
            </Elements>
          ) : (
            <button className="hpl-btn-primary" style={{ ...BTN_PRIMARY, width: "100%", marginTop: 20 }} disabled={pending || !age || !research} onClick={continueToPayment}>
              {pending ? "Please wait…" : provider === BANK ? "Place order" : "Continue to card payment"}
            </button>
          )}
        </section>
      )}
    </div>
  )
}

function CardPayment({ onError }: { onError: (e: string | null) => void }) {
  const stripe = useStripe()
  const elements = useElements()
  const [busy, setBusy] = useState(false)
  const pay = async () => {
    if (!stripe || !elements) return
    setBusy(true); onError(null)
    const { error } = await stripe.confirmPayment({ elements, redirect: "if_required", confirmParams: { return_url: `${window.location.origin}/checkout` } })
    if (error) { onError(error.message || "Your card was not charged."); setBusy(false); return }
    const res = await placeOrder()
    if (res && !res.ok) { onError(res.error); setBusy(false) }
  }
  return (
    <div style={{ marginTop: 20 }}>
      <PaymentElement />
      <button className="hpl-btn-primary" style={{ ...BTN_PRIMARY, width: "100%", marginTop: 20 }} disabled={busy || !stripe} onClick={pay}>
        {busy ? "Processing…" : "Pay and place order"}
      </button>
    </div>
  )
}
