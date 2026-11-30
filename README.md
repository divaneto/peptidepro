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

The design copies the existing hplpeptides.ie (colours, Inter/IBM Plex Mono, layout).
Its legal pages and Learn articles were imported into `storefront/content/`.

## What's included

- **Shop**: catalogue with category filters, search and sorting; product pages with
  strength options; basket; guest checkout; order confirmation.
- **Researcher verification** on entry (21+, research use only), and again at checkout.
  The backend **refuses to create an order** without that declaration, and stores it
  on the order (shown in the admin).
- **COA library**: certificates of analysis by lot number. Lookups are forgiving
  (`rt202602` finds `RT/202602`), pending lots stay hidden, and withdrawn lots are shown as withdrawn.
  Managed from **COA library** in the admin sidebar.
- **Payments**: Stripe (card, Apple Pay, Google Pay) when configured, plus bank transfer.
- **Pricing**: EUR, VAT-inclusive, with destination VAT rates for all EU countries (OSS).
- **Delivery**: Ireland tracked €6.50 (free over €150), Ireland express €12,
  EU tracked €14.50 (free over €300). These can be changed in the admin.
- **Admin dashboard** (Medusa Admin at `/app`): products, stock, orders, refunds,
  customers, promotions, price lists, tax regions, users.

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
cp .env.template .env           # paste MEDUSA_PUBLISHABLE_KEY
npm install
npm run dev                     # http://localhost:8000
```

## Deploy

See **[deploy/README.md](deploy/README.md)**.

## Before go-live checklist

- [ ] Confirm with the hosting provider **and** Stripe that they accept this product range
- [ ] Check the VAT rates in `backend/src/scripts/data/catalogue.ts` (or Admin → Tax Regions) with your accountant
- [ ] Confirm the delivery prices (the old site's shipping page showed none)
- [ ] Upload product photos and COA PDFs in the admin
- [ ] Review the imported legal pages (`storefront/content/legal.json`): the privacy and cookie pages mention CookieYes, which this build does not use
- [ ] Fill in bank details in `deploy/.env`
- [ ] Set up and test off-site backups

## Legal

All products are sold strictly for in-vitro laboratory research use only. They are not medicines,
not dietary supplements, and not for human or veterinary use.
