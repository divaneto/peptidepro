"use client"

import { Elements, PaymentElement, useElements, useStripe } from "@stripe/react-stripe-js"
import { loadStripe, type Stripe } from "@stripe/stripe-js"
import { useRouter } from "next/navigation"
import { useMemo, useState, useTransition } from "react"
import { chooseShipping, placeOrder, preparePayment, saveDetails, type CheckoutDetails } from "@/lib/actions"
import { SHOP } from "@/lib/config"
import { money } from "@/lib/format"

type Option = { id: string; name: string; description: string; amount: number }

const STRIPE = "pp_stripe_stripe"
const BANK = "pp_system_default"
let stripePromise: Promise<Stripe | null> | null = null

export default function Checkout(props: {
  countries: { code: string; name: string }[]
  providers: string[]
  stripeKey: string
  initial: CheckoutDetails
  summary: React.ReactNode
}) {
  const router = useRouter()
  const [d, setD] = useState<CheckoutDetails>(props.initial)
  const [options, setOptions] = useState<Option[] | null>(null)
  const [shipping, setShipping] = useState<string | null>(null)
  const [age, setAge] = useState(false)
  const [research, setResearch] = useState(false)
  const cardAvailable = props.providers.includes(STRIPE) && !!props.stripeKey
  const [provider, setProvider] = useState(cardAvailable ? STRIPE : BANK)
  const [clientSecret, setClientSecret] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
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
      if (r.options.length === 1) pickShipping(r.options[0].id)
      if (!r.options.length) setError("We can’t deliver to that address. Please check the country.")
    })
  }

  const pickShipping = (id: string) => {
    const previous = shipping
    setError(null); setClientSecret(null)
    setShipping(id) // select immediately; roll back if the server refuses
    start(async () => {
      const r = await chooseShipping(id)
      if (!r.ok) { setShipping(previous); return setError(r.error) }
      router.refresh()
    })
  }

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

  const field = (k: keyof CheckoutDetails, label: string, opts: { required?: boolean; type?: string; auto?: string; full?: boolean } = {}) => (
    <div className={`field${opts.full ? " full" : ""}`}>
      <label htmlFor={k}>{label}{opts.required === false ? " (optional)" : ""}</label>
      <input className="input" id={k} type={opts.type || "text"} value={d[k] || ""} onChange={set(k)} required={opts.required !== false} autoComplete={opts.auto} />
    </div>
  )

  return (
    <div className="checkout">
      <div>
        {error && <p className="alert" role="alert" style={{ marginBottom: 16 }}>{error}</p>}

        <form className="step" style={{ borderTop: 0, paddingTop: 0 }} onSubmit={submitDetails}>
          <h2><span className="step-num">01</span> Contact and delivery</h2>
          <div className="form-grid">
            {field("email", "Email", { type: "email", auto: "email", full: true })}
            {field("first_name", "First name", { auto: "given-name" })}
            {field("last_name", "Last name", { auto: "family-name" })}
            {field("company", "Company or institution", { required: false, auto: "organization", full: true })}
            {field("address_1", "Address", { auto: "address-line1", full: true })}
            {field("address_2", "Address line 2", { required: false, auto: "address-line2", full: true })}
            {field("city", "Town / city", { auto: "address-level2" })}
            {field("province", "County / region", { required: false, auto: "address-level1" })}
            {field("postal_code", "Eircode / postcode", { auto: "postal-code" })}
            <div className="field">
              <label htmlFor="country_code">Country</label>
              <select className="input" id="country_code" value={d.country_code} onChange={set("country_code")} autoComplete="country">
                {props.countries.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
              </select>
            </div>
            {field("phone", "Phone (for the courier)", { required: false, type: "tel", auto: "tel", full: true })}
          </div>
          <button className="btn btn-outline" style={{ marginTop: 20 }} disabled={pending}>
            {options ? "Update delivery options" : "Continue to delivery"}
          </button>
        </form>

        {options && options.length > 0 && (
          <div className="step">
            <h2><span className="step-num">02</span> Delivery</h2>
            <div className="stack">
              {options.map((o) => (
                <label key={o.id} className="check option">
                  <span className="row" style={{ flexWrap: "nowrap" }}>
                    <input type="radio" name="shipping" checked={shipping === o.id} onChange={() => pickShipping(o.id)} />
                    <span><strong style={{ fontWeight: 500 }}>{o.name}</strong><br /><span className="caption secondary">{o.description}</span></span>
                  </span>
                  <span className="mono">{o.amount === 0 ? "Free" : money(o.amount)}</span>
                </label>
              ))}
            </div>
          </div>
        )}

        {shipping && (
          <div className="step">
            <h2><span className="step-num">03</span> Declaration and payment</h2>
            <label className="check">
              <input type="checkbox" checked={age} onChange={(e) => { setAge(e.target.checked); setClientSecret(null) }} />
              <span>I am at least <strong>{SHOP.minimumAge} years of age</strong>.</span>
            </label>
            <label className="check" style={{ marginTop: 8 }}>
              <input type="checkbox" checked={research} onChange={(e) => { setResearch(e.target.checked); setClientSecret(null) }} />
              <span>
                I am purchasing these materials for <strong>in-vitro laboratory research use only</strong>. They are not for human or
                veterinary use, and I accept the <a href="/legal/terms" target="_blank" style={{ textDecoration: "underline" }}>terms of sale</a> and
                the <a href="/legal/research-use-policy" target="_blank" style={{ textDecoration: "underline" }}>research use policy</a>.
              </span>
            </label>

            <p className="label" style={{ marginTop: 24 }}>Payment method</p>
            <div className="stack" style={{ marginTop: 10 }}>
              {cardAvailable && (
                <label className="check option">
                  <span className="row"><input type="radio" name="pay" checked={provider === STRIPE} onChange={() => { setProvider(STRIPE); setClientSecret(null) }} /> Card</span>
                  <span className="caption secondary">Visa · Mastercard · Amex · Apple Pay · Google Pay</span>
                </label>
              )}
              {props.providers.includes(BANK) && (
                <label className="check option">
                  <span className="row"><input type="radio" name="pay" checked={provider === BANK} onChange={() => { setProvider(BANK); setClientSecret(null) }} /> Bank transfer</span>
                  <span className="caption secondary">Dispatched once funds clear</span>
                </label>
              )}
            </div>

            {provider === STRIPE && clientSecret && stripe ? (
              <Elements stripe={stripe} options={{ clientSecret, appearance: { theme: "stripe", variables: { colorPrimary: "#4B32A8", fontFamily: "Inter, system-ui, sans-serif", borderRadius: "8px" } } }}>
                <CardPayment onError={setError} />
              </Elements>
            ) : (
              <button className="btn btn-primary btn-block btn-lg" style={{ marginTop: 24 }} disabled={pending || !age || !research} onClick={continueToPayment}>
                {pending ? "Please wait…" : provider === BANK ? "Place order — pay by bank transfer" : "Continue to card payment"}
              </button>
            )}
          </div>
        )}
      </div>
      {props.summary}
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
    const { error } = await stripe.confirmPayment({
      elements,
      redirect: "if_required",
      confirmParams: { return_url: `${window.location.origin}/checkout` },
    })
    if (error) { onError(error.message || "Your card was not charged."); setBusy(false); return }
    const res = await placeOrder()
    if (res && !res.ok) { onError(res.error); setBusy(false) }
  }
  return (
    <div style={{ marginTop: 20 }}>
      <PaymentElement />
      <button className="btn btn-primary btn-block btn-lg" style={{ marginTop: 20 }} disabled={busy || !stripe} onClick={pay}>
        {busy ? "Processing…" : "Pay and place order"}
      </button>
    </div>
  )
}
