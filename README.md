# HPL Peptides — hplpeptides.ie

Source code for the HPL Peptides online shop.

| Part | Technology | Folder |
|---|---|---|
| Storefront | Next.js 16 (React 19) | [`storefront/`](storefront) |
| Commerce engine + admin dashboard | Medusa 2 (open source) | [`backend/`](backend) |
| Database | PostgreSQL 16 | Docker volume |
| Cache / jobs | Redis 7 | Docker volume |
| Hosting | Ubuntu 24.04 LTS VPS (EU), Docker Compose | [`deploy/`](deploy) |
| Security / DNS | Cloudflare (Tunnel, WAF, Access) | [`deploy/README.md`](deploy/README.md) |
| Backups | Nightly encrypted `pg_dump` → off-site via rclone | [`deploy/backup.sh`](deploy/backup.sh) |

The storefront is a **faithful copy of the live hplpeptides.ie**: its own stylesheet (copied verbatim),
page markup converted to React page by page, its interactive components (page loader, researcher gate,
header menus and drawer, cart drawer, product page, account forms) ported from its JavaScript, and its
catalogue, certificates, legal pages and guides extracted from the live site. Page-by-page screenshots
match the live site to within 0.1–0.4% at desktop and phone widths.

## What's included

- **Every live page and URL**: home, `/products` (category filters, sorting), `/products/<slug>` (with
  `?size=` sizes), `/coa-library` (lookup, match and no-match states), `/learn` + 10 guides, `/legal/*`,
  `/help`, `/contact`, `/search`, `/cart`, `/checkout`, `/account` (login, register, password reset,
  orders, addresses, details). Old `/terms/`-style URLs redirect.
- **Exact catalogue**: 33 products, 57 sizes with their SKUs, prices, stock and lot numbers,
  descriptions, specs, research citations and terms — editable in the admin.
- **Researcher verification** on entry (cookie, as on the live site) and again at checkout; the backend
  **refuses orders** without the declaration and stores it on the order (shown in the admin).
- **COA library** module: certificates by lot number, forgiving lookup, pending/released/withdrawn;
  managed under **COA library** in the admin.
- **Payments**: bank transfer (as on the live site) and, optionally, Stripe cards.
- **Email** (SMTP): order confirmation (customer + shop), password reset, contact form, newsletter
  welcome code (`WELCOME10`, 10% off). Contact messages and subscribers are stored and shown under
  **Inbox** in the admin (CSV export).
- **Pricing & delivery**: EUR, VAT-inclusive with EU destination VAT rates; Ireland tracked €6.50
  (free over €150), express €12, EU tracked €14.50 (free over €300) — all editable in the admin.

## Run it on your computer

Needs Node 20+, PostgreSQL and Redis.

```bash
# backend
cd backend
cp .env.template .env           # set DATABASE_URL
npm install
npx medusa db:migrate
npm run seed                    # prints the publishable API key
npx medusa user -e you@example.com -p secret
npm run dev                     # http://localhost:9000/app

# storefront (second terminal)
cd storefront
cp .env.template .env           # paste MEDUSA_PUBLISHABLE_KEY (server-side, read at runtime)
npm install
npm run dev                     # http://localhost:8000
```

## Deploy

See **[deploy/README.md](deploy/README.md)**.

## Before go-live checklist

- [ ] Confirm with the hosting provider **and** your payment provider that they accept this product range
- [ ] Set up SMTP (`deploy/.env`) — without it no emails are sent (they are only logged)
- [ ] Re-upload product photos and COA PDFs in the admin: on the old site every image and certificate
      file (`/api/media/...`) returns an error, so they could not be copied
- [ ] Check the VAT rates (Admin → Settings → Tax Regions) with your accountant
- [ ] Confirm delivery prices — the old shipping page left them blank; the new one says €6.50 / €12 / €14.50
- [ ] R3TA Cartridge 30 mg is listed at €0.00 on the old site; it is unavailable here until you set a price
- [ ] Fill in bank details (`deploy/.env`) for bank-transfer orders
- [ ] Set up and test off-site backups

## Legal

All products are sold strictly for in-vitro laboratory research use only. They are not medicines,
not dietary supplements, and not for human or veterinary use.
