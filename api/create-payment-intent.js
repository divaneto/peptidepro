import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { amount, email, cart } = req.body;

    // Validate input
    if (!amount || amount < 100) {
      return res.status(400).json({ error: 'Invalid amount' });
    }

    if (!email || !cart || cart.length === 0) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Create payment intent
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount), // Already in cents from frontend
      currency: 'usd',
      receipt_email: email,
      metadata: {
        order_items: JSON.stringify(cart),
        item_count: cart.reduce((sum, item) => sum + item.qty, 0),
      },
      description: `PeptidePro Research Peptides Order - ${cart.length} items`,
    });

    return res.status(200).json({
      clientSecret: paymentIntent.client_secret,
      paymentIntentId: paymentIntent.id,
    });
  } catch (error) {
    console.error('Stripe error:', error);
    return res.status(500).json({
      error: error.message || 'Payment intent creation failed',
    });
  }
}
