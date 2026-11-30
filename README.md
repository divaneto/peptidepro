# HPL Peptides — hplpeptides.ie

Storefront for **HPL Peptides**, an Irish research-peptide shop. Static HTML/CSS/JS with a Stripe card checkout and two Vercel serverless functions.

- Prices in **euro, VAT-inclusive** (Irish standard rate 23%)
- Ships to **Ireland and EU member states**; Ireland/EU flat shipping with free-shipping thresholds
- **Server-side pricing**: the payment API re-prices every order from the catalogue, so a tampered cart can't change what is charged
- Pages: shop, quality & testing, shipping & returns, FAQ, contact, checkout, order confirmation

## Project structure

```
catalog.js                    # ← products, prices, shipping, contact email (single source of truth)
index.html                    # Shop + info sections
checkout.html                 # Checkout (Stripe Card Element)
success.html                  # Order confirmation
api/create-payment-intent.js  # POST: prices cart server-side, creates a EUR PaymentIntent
api/config.js                 # GET: returns the Stripe publishable key from env
vercel.json                   # Headers, redirects, function config
```

## Editing products, prices and shipping

Everything lives in `catalog.js`:

- `PRODUCTS` — each product's `price` is in **cents, incl. VAT** (`8900` = €89.00)
- `SHOP.shipping` — `IE` and `EU` flat rates and `freeOver` thresholds (cents)
- `SHOP.countries` — countries offered at checkout
- `SHOP.email` — contact address shown on the site (**set the real one before launch**)

Both the browser and the API read this file, so a change here updates the shop and the amount charged.

## Setup

1. `npm install`
2. Get keys from the [Stripe dashboard](https://dashboard.stripe.com/apikeys) and set them as environment variables (locally in `.env.local`, on Vercel under **Settings → Environment Variables**):
   ```
   STRIPE_PUBLIC_KEY=pk_live_...   # or pk_test_...
   STRIPE_SECRET_KEY=sk_live_...   # or sk_test_...
   ```
3. Run locally with the API: `npm run dev` (uses `vercel dev`). `npm run dev:static` serves the pages only (checkout payments won't work without the API).

Test card: `4242 4242 4242 4242`, any future expiry, any CVC. `4000 0025 0000 3155` triggers 3-D Secure.

## Deploying to hplpeptides.ie

1. Import the GitHub repo into Vercel and add the two Stripe env vars.
2. In Vercel → **Settings → Domains**, add `hplpeptides.ie` and `www.hplpeptides.ie`.
3. At your `.ie` registrar, point DNS at Vercel as instructed there (an `A` record for the apex and a `CNAME` for `www`).
4. In Stripe, switch to live keys once the account is activated.

## Before going live — checklist

- [ ] Real contact email in `catalog.js`, and a registered business name/address in the footer (required for EU distance selling)
- [ ] Terms of sale, privacy policy (GDPR) and cookie notice pages
- [ ] Stripe webhook (`payment_intent.succeeded`) to record orders and send confirmations — currently orders are only visible in the Stripe dashboard
- [ ] Confirm with Stripe that your product range is permitted on your account (see below)
- [ ] Confirm the regulatory status of each product in Ireland with the HPRA / a solicitor

## Regulatory note

Several listed compounds (e.g. semaglutide, tirzepatide, bremelanotide) are authorised medicines in the EU and prescription-only in Ireland, and the HPRA has issued warnings about unauthorised products such as Melanotan II. "Research use only" labelling does not by itself make supply lawful, and payment processors (including Stripe) restrict sales of unapproved drugs and pseudo-pharmaceuticals. Get this checked before taking live payments.

## Disclaimer

All products are sold for *in vitro* laboratory research use only. Not for human or veterinary use.
