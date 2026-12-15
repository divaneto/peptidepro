<p><img src="img/logo-lockup.webp" alt="HPL Peptides" width="240"></p>

# HPL Peptides – Premium Research Peptides E-Commerce

A modern, high-performance e-commerce platform for research-grade peptides with **Stripe payment integration**, built with vanilla JavaScript, HTML5, and CSS3. Fully serverless with Vercel deployment.

![Status](https://img.shields.io/badge/status-active-brightgreen)
![License](https://img.shields.io/badge/license-MIT-blue)
![Stripe](https://img.shields.io/badge/Stripe-Integrated-5433FF)

---

## ✨ Features

### 🛍️ Shopping Experience
- **12+ Premium Peptides** — BPC-157, TB-500, Semaglutide, Tirzepatide, AOD-9604, and more
- **Real-time Cart** — Add/remove items with live totals and localStorage persistence
- **Smart Search & Filter** — Category filtering (Research, Metabolic, Cosmetic, Blends) + keyword search
- **Product Details** — Purity %, molecular weight, size, and pricing info
- **Responsive Design** — Mobile-first, works on all devices

### 🧮 Peptide Calculator & Protocol Planner (`/calculator.html`)
- **Reconstitution** — concentration, volume and U-100 syringe units per dose, doses per vial, syringe diagram
- **Dated schedules** — start date, 1–3 doses/day at set times, daily / every other day / every N days / chosen weekdays / 5-on-2-off
- **Cycles & dose steps** — on/off cycles with breaks, step-ups every N weeks to a cap
- **Vial tracking** — schedules a new vial when one runs out or passes its use-within limit
- **Dose log** — tick off doses, next-dose card, month calendar; saved in localStorage
- **Export** — .ics calendar (with reminders), CSV, print

### 💳 Payments
- **Stripe Payment Element** — Card, Apple Pay, Google Pay support
- **PCI Compliance** — All card data handled securely by Stripe
- **Order Metadata** — Automatic tracking of cart contents and order details
- **Client-side validation** — Real-time error messaging

### 🔐 Security
- **No credential storage** — Payment data never touches your servers
- **HTTPS only** — Secure data transmission
- **Research-use compliance** — Terms acceptance + regulatory disclaimers
- **Billing address collection** — Full customer verification

### 📦 Deployment
- **Vercel Serverless** — Auto-scaling API endpoints
- **Zero configuration** — Deployments with `git push`
- **Environment variables** — Secure secret management
- **Global CDN** — Fast content delivery

---

## 🚀 Quick Start

### 1. **Clone & Setup**
```bash
git clone https://github.com/divaneto/peptidepro.git
cd peptidepro
npm install
```

### 2. **Get Stripe Keys**
- Go to [Stripe Dashboard](https://dashboard.stripe.com)
- Navigate to **Developers → API Keys**
- Copy your **Publishable Key** (`pk_test_...`)
- Copy your **Secret Key** (`sk_test_...`)

### 3. **Configure Environment**
```bash
cp .env.example .env.local
```
Edit `.env.local` and add your Stripe keys:
```
STRIPE_PUBLIC_KEY=pk_test_YOUR_KEY
STRIPE_SECRET_KEY=sk_test_YOUR_KEY
```

### 4. **Update Frontend**
Edit `checkout.html` and replace the placeholder:
```javascript
const STRIPE_PUBLIC_KEY = 'pk_test_YOUR_ACTUAL_KEY';
```

### 5. **Run Locally**
```bash
npm run dev
# Opens http://localhost:3000
```

---

## 📂 Project Structure

```
peptidepro/
├── index.html              # Main store page
├── checkout.html           # Checkout with Stripe
├── success.html            # Order confirmation
├── api/
│   └── create-payment-intent.js  # Serverless payment endpoint
├── vercel.json            # Vercel configuration
├── package.json           # Dependencies
├── .env.example           # Environment template
└── .gitignore            # Git ignore rules
```

---

## 🔄 Payment Flow

```
Customer → Add to Cart → Checkout
    ↓
Customer fills billing & card details
    ↓
Frontend calls `/api/create-payment-intent`
    ↓
Backend creates Stripe PaymentIntent (server-side)
    ↓
Frontend confirms payment with `confirmCardPayment()`
    ↓
Stripe processes charge
    ↓
Success page displays Order ID
    ↓
Email confirmation sent (optional)
```

---

## 🛠️ API Endpoints

### `POST /api/create-payment-intent`
Creates a Stripe PaymentIntent for secure payment processing.

**Request:**
```json
{
  "amount": 12500,
  "email": "research@lab.edu",
  "cart": [
    {
      "id": "bpc157",
      "name": "BPC-157",
      "price": 89.00,
      "qty": 1,
      "icon": "🧬"
    }
  ]
}
```

**Response:**
```json
{
  "clientSecret": "pi_123456789_secret_xyz",
  "paymentIntentId": "pi_123456789"
}
```

---

## 📋 Products Catalog

| Peptide | Category | Purity | Price | Status |
|---------|----------|--------|-------|--------|
| BPC-157 | Research | ≥99% | $89.00 | ⭐ Popular |
| TB-500 | Research | ≥98% | $95.00 | ⭐ Popular |
| Semaglutide | Metabolic | ≥99% | $129.00 | 👑 Premium |
| Tirzepatide | Metabolic | ≥98% | $159.00 | 🆕 New |
| AOD-9604 | Metabolic | ≥98% | $75.00 | — |
| Ipamorelin | Research | ≥99% | $68.00 | — |
| CJC-1295 | Research | ≥98% | $82.00 | ⭐ Popular |
| Melanotan II | Cosmetic | ≥98% | $55.00 | — |
| GHK-Cu | Cosmetic | ≥99% | $72.00 | 👑 Premium |
| PT-141 | Research | ≥98% | $110.00 | 🆕 New |
| Sermorelin | Research | ≥98% | $60.00 | — |
| Epithalon | Cosmetic | ≥99% | $78.00 | — |

---

## 🌐 Deployment to Vercel

### 1. **Push to GitHub**
```bash
git add .
git commit -m "Add Stripe integration"
git push origin main
```

### 2. **Deploy on Vercel**
- Go to [vercel.com](https://vercel.com)
- Click **"New Project"**
- Select your GitHub repo
- Vercel auto-detects the config

### 3. **Add Environment Variables**
- In Vercel Dashboard → Settings → Environment Variables
- Add `STRIPE_SECRET_KEY` with your secret key
- Add `STRIPE_PUBLIC_KEY` with your public key

### 4. **Live!**
Your site is now live at `https://peptidepro.vercel.app` (or custom domain)

---

## 💰 Stripe Test Cards

Test the checkout with these cards:

| Card | CVC | Expiry | Outcome |
|------|-----|--------|---------|
| `4242 4242 4242 4242` | Any | Future | ✅ Success |
| `4000 0000 0000 9995` | Any | Future | ❌ Fails |
| `4000 0025 0000 3155` | Any | Future | ⚠️ Requires 3D Secure |

**Expiry date:** Any future date (e.g., 12/25)  
**CVC:** Any 3-digit number

---

## 🔒 Security Best Practices

✅ **Implemented:**
- Never store full card numbers (Stripe handles it)
- HTTPS-only communication
- Server-side PaymentIntent creation
- Environment variables for secrets
- Research-use compliance terms

⚠️ **To Add (Production):**
- CORS configuration for allowed domains
- Rate limiting on API endpoints
- Webhook verification for payment events
- Database logging for audit trails
- Email receipt generation

---

## 📧 Email Receipts (Optional)

To enable automated receipt emails:

1. Sign up for [SendGrid](https://sendgrid.com)
2. Get your API key
3. Add to `.env.local`: `SENDGRID_API_KEY=...`
4. Uncomment email logic in `api/create-payment-intent.js`

---

## 🐛 Troubleshooting

### "Stripe is not defined"
- Check that `<script src="https://js.stripe.com/v3/"></script>` is in `checkout.html`
- Verify STRIPE_PUBLIC_KEY is set correctly

### "Payment intent creation failed"
- Ensure STRIPE_SECRET_KEY is set in environment
- Check that amount is > $1.00 (100 cents)
- Verify request headers include `Content-Type: application/json`

### Cart not persisting
- Check browser's localStorage is enabled
- Open DevTools → Application → Local Storage → Check `peptidepro_cart`

---

## 📱 Browser Support

- ✅ Chrome/Edge 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Mobile browsers (iOS Safari, Chrome Android)

---

## 📄 License

MIT License — Feel free to use this for your research peptide business!

---

## 🤝 Contributing

Contributions welcome! Please:
1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## ⚖️ Legal Disclaimer

**For Research Use Only.** These peptides are intended solely for scientific research by qualified professionals. Users are responsible for ensuring compliance with all applicable laws and regulations in their jurisdiction. HPL Peptides does not endorse any use outside of legitimate research contexts.

---

## 📞 Support

- 📧 Email: lab@hplpeptides.ie
- 🐛 Issues: [GitHub Issues](https://github.com/divaneto/peptidepro/issues)
- 💬 Discussions: [GitHub Discussions](https://github.com/divaneto/peptidepro/discussions)

---

**Built with ❤️ for the research community**

*Last updated: June 2026 | Stripe API v2024-06 | Node 18.x*
