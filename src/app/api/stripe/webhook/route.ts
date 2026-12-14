import type Stripe from 'stripe';
import { getStripe } from '@/lib/stripe';
import { getSupabaseAdmin } from '@/lib/supabase-admin';

// POST /api/stripe/webhook
// Stripe calls this URL directly to report payment results. It is the ONLY place a
// donation is ever marked 'paid' — visiting the success page proves nothing.
//
// Safety:
// - The Stripe signature is verified, so nobody can fake a payment confirmation.
// - Every status change is conditional (e.g. only 'pending' -> 'paid'), so receiving
//   the same event twice can never double-count a donation.
// - Processed event ids are logged in stripe_events and skipped if seen again.
// - The amount, currency and location reported by Stripe must match the donation row.

type DonationRow = {
  id: string;
  location_id: string | null;
  amount: number;
  currency: string;
  payment_status: string;
  donor_email: string | null;
  stripe_checkout_session_id: string | null;
};

const DONATION_COLUMNS = 'id,location_id,amount,currency,payment_status,donor_email,stripe_checkout_session_id';
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function idOf(value: string | { id: string } | null | undefined): string | null {
  if (!value) return null;
  return typeof value === 'string' ? value : value.id;
}

/** Find the donation this Checkout Session belongs to. */
async function findDonation(session: Stripe.Checkout.Session): Promise<DonationRow | null> {
  const supabase = getSupabaseAdmin();
  const donationId = session.metadata?.donation_id;

  const query = supabase.from('donations').select(DONATION_COLUMNS);
  const { data, error } =
    donationId && UUID_PATTERN.test(donationId)
      ? await query.eq('id', donationId).maybeSingle()
      : await query.eq('stripe_checkout_session_id', session.id).maybeSingle();

  if (error) throw new Error(`Donation lookup failed: ${error.message}`);
  return (data as DonationRow | null) ?? null;
}

/** Check that what Stripe reports matches what we recorded. Returns a reason if it does not. */
function mismatchReason(donation: DonationRow, session: Stripe.Checkout.Session): string | null {
  if (donation.stripe_checkout_session_id && donation.stripe_checkout_session_id !== session.id) {
    return `session id ${session.id} does not match recorded ${donation.stripe_checkout_session_id}`;
  }
  if (session.amount_total !== donation.amount) {
    return `amount ${session.amount_total} does not match recorded ${donation.amount}`;
  }
  if ((session.currency ?? '').toLowerCase() !== donation.currency) {
    return `currency ${session.currency} does not match recorded ${donation.currency}`;
  }
  const sessionLocation = session.metadata?.location_id || null;
  if (sessionLocation !== donation.location_id) {
    return `location ${sessionLocation} does not match recorded ${donation.location_id}`;
  }
  return null;
}

/** checkout.session.completed / checkout.session.async_payment_succeeded */
async function handleSessionPaid(session: Stripe.Checkout.Session) {
  const supabase = getSupabaseAdmin();
  const donation = await findDonation(session);

  if (!donation) {
    // Not a donation created by this website — ignore it.
    console.warn(`[Webhook] No donation found for session ${session.id}; ignoring.`);
    return;
  }

  const problem = mismatchReason(donation, session);
  if (problem) {
    // Do NOT mark as paid. Logged for manual review.
    console.error(`[Webhook] Donation ${donation.id} NOT confirmed: ${problem}`);
    return;
  }

  const paymentIntentId = idOf(session.payment_intent);

  if (session.payment_status !== 'paid') {
    // Delayed payment methods: wait for checkout.session.async_payment_succeeded.
    await supabase
      .from('donations')
      .update({ stripe_checkout_session_id: session.id, stripe_payment_intent_id: paymentIntentId })
      .eq('id', donation.id)
      .eq('payment_status', 'pending');
    return;
  }

  const update: Record<string, unknown> = {
    payment_status: 'paid',
    paid_at: new Date().toISOString(),
    stripe_checkout_session_id: session.id,
    stripe_payment_intent_id: paymentIntentId,
  };
  // Keep the email Stripe collected at checkout if the donor left it empty on our form.
  if (!donation.donor_email && session.customer_details?.email) {
    update.donor_email = session.customer_details.email;
  }

  // Only a 'pending' donation can become 'paid' — this makes repeats harmless.
  const { error } = await supabase
    .from('donations')
    .update(update)
    .eq('id', donation.id)
    .eq('payment_status', 'pending');

  if (error) throw new Error(`Could not mark donation ${donation.id} as paid: ${error.message}`);
}

/** checkout.session.async_payment_failed -> 'failed';  checkout.session.expired -> 'expired' */
async function handleSessionNotPaid(session: Stripe.Checkout.Session, status: 'failed' | 'expired') {
  const supabase = getSupabaseAdmin();
  const donation = await findDonation(session);
  if (!donation) return;

  const { error } = await supabase
    .from('donations')
    .update({ payment_status: status })
    .eq('id', donation.id)
    .eq('payment_status', 'pending');

  if (error) throw new Error(`Could not mark donation ${donation.id} as ${status}: ${error.message}`);
}

/** charge.refunded — only a FULL refund changes the status (partial refunds are logged). */
async function handleChargeRefunded(charge: Stripe.Charge) {
  const paymentIntentId = idOf(charge.payment_intent);
  if (!paymentIntentId) return;

  if (!charge.refunded) {
    console.warn(`[Webhook] Partial refund on ${paymentIntentId}; donation status unchanged.`);
    return;
  }

  const { error } = await getSupabaseAdmin()
    .from('donations')
    .update({ payment_status: 'refunded' })
    .eq('stripe_payment_intent_id', paymentIntentId)
    .eq('payment_status', 'paid');

  if (error) throw new Error(`Could not mark refund for ${paymentIntentId}: ${error.message}`);
}

export async function POST(request: Request) {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!webhookSecret) {
    console.error('[Webhook] STRIPE_WEBHOOK_SECRET is not set.');
    return new Response('Webhook not configured', { status: 500 });
  }

  const signature = request.headers.get('stripe-signature');
  if (!signature) return new Response('Missing Stripe signature', { status: 400 });

  // The signature is calculated over the raw body, so read it as text (not JSON).
  const payload = await request.text();

  let event: Stripe.Event;
  try {
    event = getStripe().webhooks.constructEvent(payload, signature, webhookSecret);
  } catch (error) {
    console.error('[Webhook] Signature verification failed:', (error as Error).message);
    return new Response('Invalid signature', { status: 400 });
  }

  try {
    const supabase = getSupabaseAdmin();

    // Skip events we have already processed.
    const { data: seen, error: seenError } = await supabase
      .from('stripe_events')
      .select('id')
      .eq('id', event.id)
      .maybeSingle();
    if (seenError) throw new Error(`stripe_events lookup failed: ${seenError.message}`);
    if (seen) return Response.json({ received: true, duplicate: true });

    switch (event.type) {
      case 'checkout.session.completed':
      case 'checkout.session.async_payment_succeeded':
        await handleSessionPaid(event.data.object);
        break;
      case 'checkout.session.async_payment_failed':
        await handleSessionNotPaid(event.data.object, 'failed');
        break;
      case 'checkout.session.expired':
        await handleSessionNotPaid(event.data.object, 'expired');
        break;
      case 'charge.refunded':
        await handleChargeRefunded(event.data.object);
        break;
      default:
        // Other event types are not used by this website.
        break;
    }

    const { error: logError } = await supabase
      .from('stripe_events')
      .upsert({ id: event.id, type: event.type }, { onConflict: 'id', ignoreDuplicates: true });
    if (logError) console.error('[Webhook] Could not log event:', logError.message);

    return Response.json({ received: true });
  } catch (error) {
    // Returning 500 makes Stripe retry later. All updates above are safe to repeat.
    console.error(`[Webhook] Error processing ${event.type} (${event.id}):`, (error as Error).message);
    return new Response('Webhook processing error', { status: 500 });
  }
}
