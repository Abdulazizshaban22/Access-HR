
// Express.js example endpoints (optional).
// These illustrate Stripe Connect flows for a marketplace.
// Replace STRIPE_SECRET with your key and install `stripe` + `express`.

import express from 'express';
import Stripe from 'stripe';

const app = express();
app.use(express.json());
const stripe = new Stripe(process.env.STRIPE_SECRET as string, { apiVersion: '2024-06-20' });

// Create an Express/Custom connected account link for onboarding
app.post('/connect/account-link', async (req, res) => {
  const account = await stripe.accounts.create({ type: 'express' });
  const link = await stripe.accountLinks.create({
    account: account.id,
    refresh_url: req.body.refresh_url || 'https://your-app/connect/refresh',
    return_url: req.body.return_url || 'https://your-app/connect/return',
    type: 'account_onboarding'
  });
  res.json({ ok:true, account_id: account.id, url: link.url });
});

// Create a PaymentIntent and take an application fee for the platform
app.post('/market/checkout', async (req, res) => {
  const { amount, currency, connected_account } = req.body;
  const pi = await stripe.paymentIntents.create({
    amount, currency,
    application_fee_amount: Math.round(amount * 0.10), // 10% platform fee example
    transfer_data: { destination: connected_account }
  });
  res.json({ ok:true, payment_intent: pi.id, client_secret: pi.client_secret });
});

app.listen(9305, ()=> console.log('Stripe Connect stub on :9305'));
