// Exposes the Stripe *publishable* key (safe for browsers) from the
// STRIPE_PUBLIC_KEY environment variable, so it isn't hard-coded in HTML.
export default function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const key = process.env.STRIPE_PUBLIC_KEY || '';
  if (!key.startsWith('pk_')) {
    return res.status(500).json({ error: 'Payments are not configured yet' });
  }
  return res.status(200).json({ stripePublicKey: key });
}
