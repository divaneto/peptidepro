# Deploying HPL Peptides to a European VPS

The stack runs on one Ubuntu LTS server with Docker:

```
                Cloudflare (DNS, TLS, WAF, caching)
                         │  Cloudflare Tunnel (outbound only — no open ports)
┌────────────────────────┼───────────────────────────────────────────┐
│ VPS (Ubuntu 24.04 LTS) │                                           │
│   cloudflared ─────────┼──► storefront  (Next.js)   hplpeptides.ie │
│                        └──► backend     (Medusa)    admin.hplpeptides.ie/app
│                               │                                    │
│                         postgres 16    redis 7                     │
│   cron 03:17 ──► backup.sh ──► encrypted dump ──► off-site storage │
└────────────────────────────────────────────────────────────────────┘
```

Expect about an hour, most of it waiting for DNS.

---

## 1. Rent the server

Any managed or unmanaged VPS **in the EU** with **Ubuntu 24.04 LTS**, at least
**4 GB RAM, 2 vCPU, 40 GB disk** (e.g. Hetzner Cloud CX32 in Falkenstein/Helsinki,
OVHcloud VPS in Gravelines/Frankfurt, Scaleway, Netcup).

> Before you pay, read the provider's acceptable-use policy and confirm they accept
> a research-chemicals shop. Ask in writing if unsure — a provider that suspends you
> later is the GoDaddy problem again.

Add your SSH key when creating the server, then log in: `ssh root@SERVER_IP`.

## 2. Get the code onto the server

The repository should be **private**. On the server:

```bash
ssh-keygen -t ed25519 -C hpl-vps -f ~/.ssh/github_deploy -N ""
cat ~/.ssh/github_deploy.pub
```

Add that key on GitHub → repository → **Settings → Deploy keys** (read-only), then:

```bash
GIT_SSH_COMMAND="ssh -i ~/.ssh/github_deploy" git clone git@github.com:divaneto/peptidepro.git /opt/hpl
cd /opt/hpl
git config core.sshCommand "ssh -i ~/.ssh/github_deploy"
```

## 3. Prepare the server

```bash
sudo bash deploy/setup-vps.sh
```

Installs Docker, a firewall that allows SSH only, automatic security updates,
fail2ban, rclone/gpg and the daily backup job.

## 4. Cloudflare

1. Add **hplpeptides.ie** to Cloudflare (free plan is fine) and change the
   nameservers at your `.ie` registrar to the two Cloudflare gives you.
2. **SSL/TLS → Overview:** *Full*. **SSL/TLS → Edge Certificates:** *Always Use HTTPS* on.
3. **Zero Trust → Networks → Tunnels → Create tunnel** (type *Cloudflared*), name it
   `hpl-vps`, and copy the **token** (the long string after `--token`).
4. In the tunnel, add **Public hostnames**:

   | Hostname | Service |
   |---|---|
   | `hplpeptides.ie` | `http://storefront:8000` |
   | `www.hplpeptides.ie` | `http://storefront:8000` |
   | `admin.hplpeptides.ie` | `http://backend:9000` |

5. **Protect the admin:** Zero Trust → Access → Applications → *Self-hosted*,
   domain `admin.hplpeptides.ie`, policy *Allow* → *Emails* → your staff emails.
   Add a second application for `admin.hplpeptides.ie/hooks/*` with policy
   *Bypass → Everyone* so Stripe webhooks still reach the server.
6. Optional: a redirect rule `www.hplpeptides.ie/*` → `https://hplpeptides.ie/$1`.

## 5. Configure

```bash
cd /opt/hpl/deploy
cp .env.example .env
nano .env
```

Fill in `POSTGRES_PASSWORD`, `JWT_SECRET`, `COOKIE_SECRET` (each `openssl rand -hex 32`),
`CLOUDFLARE_TUNNEL_TOKEN`, and the bank details. Leave `MEDUSA_PUBLISHABLE_KEY`
empty for now.

## 6. Start, seed, create your admin login

```bash
docker compose up -d --build
docker compose logs -f backend          # wait for "Server is ready", then Ctrl+C

docker compose exec backend npx medusa exec ./src/scripts/seed.js
#   → prints "Publishable API key: pk_…" — put it in .env as MEDUSA_PUBLISHABLE_KEY

docker compose exec backend npx medusa user -e you@hplpeptides.ie -p 'a-long-password'
docker compose up -d storefront         # picks up the publishable key
```

The shop is now live on https://hplpeptides.ie and the admin on
https://admin.hplpeptides.ie/app.

## 7. Email

Set `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` and `MAIL_FROM` in `deploy/.env` (any SMTP
service: Brevo, Postmark, Amazon SES, Mailgun, Google Workspace…), then `docker compose up -d`.
Add the provider's SPF/DKIM records for hplpeptides.ie in Cloudflare DNS so emails aren't marked as spam.
Until SMTP is set, emails are written to `docker compose logs backend` instead.

## 8. Card payments (Stripe, optional)

1. Stripe Dashboard → Developers → API keys: put the secret key in `STRIPE_API_KEY`
   and the publishable key in `STRIPE_PUBLISHABLE_KEY`.
2. Developers → Webhooks → *Add endpoint*:
   `https://admin.hplpeptides.ie/hooks/payment/stripe_stripe`, events
   `payment_intent.succeeded`, `payment_intent.amount_capturable_updated`,
   `payment_intent.payment_failed`. Copy the signing secret into `STRIPE_WEBHOOK_SECRET`.
3. `docker compose up -d` then, in the admin, **Settings → Regions → Ireland & EU →
   Edit** and add *Stripe* as a payment provider.

> Confirm with Stripe that your product range is allowed on your account **before**
> taking live payments; Stripe restricts unapproved pharmaceuticals.

Without Stripe the shop still works with **bank transfer**: the order is
*Authorized*, and you press **Capture payment** in the admin once the money arrives.

## 9. Off-site backups

```bash
rclone config        # create a remote, e.g. "b2" (Backblaze B2) or "box" (Hetzner Storage Box, SFTP)
nano deploy/.env     # BACKUP_REMOTE=b2:hpl-backups   BACKUP_PASSPHRASE=…
./deploy/backup.sh   # test it once
```

Runs every night at 03:17 (log: `/var/log/hpl-backup.log`). **Store
`BACKUP_PASSPHRASE` in your password manager** — backups can't be decrypted without it.

Restore: `./deploy/restore.sh b2:hpl-backups/hpl-YYYYMMDD-HHMMSS.tar.gpg`

## Everyday operations

| Task | Command (in `/opt/hpl/deploy`) |
|---|---|
| Deploy a new version | `git pull && docker compose up -d --build` |
| See logs | `docker compose logs -f backend` (or `storefront`) |
| Restart everything | `docker compose restart` |
| Status | `docker compose ps` |
| Admin from your laptop without Cloudflare | `ssh -L 9000:localhost:9000 root@SERVER_IP` → http://localhost:9000/app |

Products, prices, stock, shipping rates, VAT and orders are all managed in the admin.
Certificates are under **COA library** in the admin sidebar.
