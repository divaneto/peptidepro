import nodemailer, { type Transporter } from "nodemailer"

/**
 * Transactional email over SMTP (any provider: Brevo, Postmark, SES, Mailgun,
 * Google Workspace…). Configure SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS,
 * MAIL_FROM. Without SMTP_HOST, emails are written to the log instead.
 */
let transporter: Transporter | null = null

export const SHOP = {
  name: "HPL Peptides",
  email: process.env.SHOP_EMAIL || "lab@hplpeptides.ie",
  url: (process.env.STOREFRONT_URL || "https://hplpeptides.ie").replace(/\/$/, ""),
  from: process.env.MAIL_FROM || "HPL Peptides <lab@hplpeptides.ie>",
}

function getTransporter() {
  if (!process.env.SMTP_HOST) return null
  transporter ??= nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
  })
  return transporter
}

export type Mail = { to: string; subject: string; text: string; html?: string; replyTo?: string }

export async function sendMail(mail: Mail, logger?: { info: (m: string) => void; error: (m: string) => void }) {
  const t = getTransporter()
  if (!t) {
    logger?.info(`[mail not sent — SMTP_HOST not set] to=${mail.to} subject="${mail.subject}"\n${mail.text}`)
    return
  }
  try {
    await t.sendMail({ from: SHOP.from, ...mail })
  } catch (e) {
    logger?.error(`Failed to send "${mail.subject}" to ${mail.to}: ${(e as Error).message}`)
  }
}

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!)

/** Minimal branded HTML wrapper (HPL purple). */
export function layout(title: string, bodyHtml: string) {
  return `<!doctype html><html><body style="margin:0;background:#FBFAFE;font-family:Inter,Arial,sans-serif;color:#17102B">
<div style="max-width:560px;margin:0 auto;padding:32px 24px">
<div style="font-size:12px;letter-spacing:.12em;color:#4B32A8;font-family:monospace">HPL PEPTIDES</div>
<h1 style="font-weight:300;font-size:26px;letter-spacing:-.02em;margin:12px 0 20px">${esc(title)}</h1>
${bodyHtml}
<p style="margin-top:32px;font-size:12px;color:#8C86A0">All products are sold strictly for laboratory research use only. Not for human or veterinary use.<br>${esc(SHOP.name)} · ${esc(SHOP.email)}</p>
</div></body></html>`
}
export { esc }
