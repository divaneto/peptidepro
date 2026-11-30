import Stripe from 'stripe';
import '../catalog.js'; // defines globalThis.HPL

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
const { SHOP, priceCart } = globalThis.HPL;

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { email, cart, country } = req.body || {};

    if (!email || typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: 'A valid email address is required' });
    }
    if (!country || !SHOP.countries[country]) {
      return res.status(400).json({ error: 'We currently ship to Ireland and EU countries only' });
    }

    // Never trust client prices: re-price every line from the catalogue.
    const order = priceCart(cart, country);
    if (order.lines.length === 0) {
      return res.status(400).json({ error: 'Your cart is empty' });
    }

    const paymentIntent = await stripe.paymentIntents.create({
      amount: order.total,
      currency: SHOP.currency,
      receipt_email: email,
      payment_method_types: ['card'], // matches the Card Element on checkout.html
      metadata: {
        shop: SHOP.domain,
        country,
        // Stripe metadata values are limited to 500 chars.
        items: order.lines.map((l) => `${l.id}x${l.qty}`).join(',').slice(0, 500),
        subtotal: String(order.subtotal),
        shipping: String(order.shipping),
        vat_included: String(order.vatIncluded),
      },
      description: `${SHOP.name} order – ${order.lines.reduce((s, l) => s + l.qty, 0)} item(s)`,
    });

    return res.status(200).json({
      clientSecret: paymentIntent.client_secret,
      paymentIntentId: paymentIntent.id,
      order,
    });
  } catch (error) {
    console.error('Stripe error:', error);
    return res.status(500).json({ error: 'Could not start payment. Please try again.' });
  }
}
