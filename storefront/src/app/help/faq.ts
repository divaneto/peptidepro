import { SHOP } from "@/lib/config"

export const FAQ: [string, string][] = [
  ["What does “research use only” actually mean?", "Our compounds are sold as laboratory reagents for in-vitro research by qualified researchers and institutions. They are not medicines, dietary supplements or cosmetics, and they are not for human or veterinary use, ingestion or administration of any kind. Every order includes a declaration to that effect."],
  ["How do I check a certificate?", "Every vial carries a lot number. Enter it in the COA library and the certificate for that exact batch is returned: laboratory, method, HPLC purity and date of analysis. Capitals, spacing and punctuation do not matter."],
  ["What if a compound has no purity figure?", "Then its current lot is still at the laboratory. We publish the certificate as soon as the result returns and never print a figure we cannot document."],
  ["How do I pay?", "By card (processed securely by Stripe — we never see your card details) or by bank transfer. Bank-transfer orders are dispatched the next working day after the funds clear."],
  ["How is it packed and shipped?", "In a plain outer box with no product markings. Orders are dispatched from Ireland with tracking; delivery costs are always shown in full at checkout before you pay."],
  ["Can I return an order?", `You have 14 days to cancel. Sealed vials can be returned; unsealed vials cannot, for health and hygiene reasons. If anything arrives damaged, incorrect or does not match its certificate, email ${SHOP.email} and we will replace or refund it.`],
  ["Do I need an account?", "No. Checkout is guest-only; your order confirmation and tracking come by email."],
  ["Where do you ship?", "To Ireland and all EU member states. Inside the EU there are no customs charges."],
]
