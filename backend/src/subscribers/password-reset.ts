import type { SubscriberArgs, SubscriberConfig } from "@medusajs/framework"
import { layout, sendMail, SHOP } from "../lib/mailer"

/** Medusa emits this when a customer asks to reset their password. */
export default async function passwordReset({
  event: { data },
  container,
}: SubscriberArgs<{ entity_id: string; token: string; actor_type: string }>) {
  if (data.actor_type !== "customer") return
  const link = `${SHOP.url}/account/reset-password?token=${encodeURIComponent(data.token)}&email=${encodeURIComponent(data.entity_id)}`
  await sendMail(
    {
      to: data.entity_id,
      subject: "Reset your password — HPL Peptides",
      text: `Someone asked to reset the password for this email address. Use this link within 15 minutes:\n${link}\n\nIf it wasn't you, ignore this email.`,
      html: layout("Reset your password", `<p>Someone asked to reset the password for this email address. The link works for 15 minutes.</p><p><a href="${link}" style="display:inline-block;background:#4B32A8;color:#fff;border-radius:999px;padding:12px 22px;text-decoration:none">Set a new password</a></p><p style="font-size:13px;color:#5A5370">If it wasn't you, ignore this email — your password stays the same.</p>`),
    },
    container.resolve("logger")
  )
}

export const config: SubscriberConfig = { event: "auth.password_reset" }
