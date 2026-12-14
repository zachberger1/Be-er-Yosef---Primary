import 'server-only';
import Stripe from 'stripe';

// Server-only Stripe client. The `server-only` import makes the build fail
// if this file is ever imported into browser code, so the secret key cannot leak.

let stripeClient: Stripe | null = null;

export function getStripe(): Stripe {
  if (stripeClient) return stripeClient;

  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey) {
    throw new Error('STRIPE_SECRET_KEY is not set.');
  }

  stripeClient = new Stripe(secretKey);
  return stripeClient;
}
