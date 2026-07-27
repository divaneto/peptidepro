export default function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const stripePublicKey = process.env.STRIPE_PUBLIC_KEY;

  if (!stripePublicKey) {
    return res.status(500).json({ error: 'Stripe public key not configured' });
  }

  res.setHeader('Cache-Control', 'no-store');
  return res.status(200).json({ stripePublicKey });
}
