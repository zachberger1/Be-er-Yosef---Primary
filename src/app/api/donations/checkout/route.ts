import { getStripe } from '@/lib/stripe';
import { getSupabaseAdmin } from '@/lib/supabase-admin';
import {
  DEDICATION_LABELS,
  DONATION_CURRENCY,
  MAX_DEDICATION_LENGTH,
  MAX_DONATION_ILS,
  MIN_DONATION_ILS,
  isDedicationType,
  isDonatableLocation,
  isUuid,
  shekelsToAgorot,
} from '@/lib/donation-config';

// POST /api/donations/checkout
// Validates the donation on the server, records it as 'pending' in Supabase,
// creates a Stripe Checkout Session and returns its URL.
// Nothing sent by the browser is trusted: the amount, location and text are all re-checked here.

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function fail(message: string, status = 400) {
  return Response.json({ error: message }, { status });
}

function optionalText(value: unknown, maxLength: number): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  return trimmed ? trimmed.slice(0, maxLength) : null;
}

function getSiteUrl(request: Request): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  const base = configured || new URL(request.url).origin;
  return base.replace(/\/+$/, '');
}

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return fail('Invalid request.');
  }

  // --- Donation type and location -------------------------------------------------
  const donationType = body.donationType;
  if (donationType !== 'general' && donationType !== 'location') {
    return fail('Please choose a project-wide or location donation.');
  }

  // --- Amount (whole shekels from the form -> agorot for Stripe and the database) ---
  const amount = Number(body.amount);
  if (!Number.isInteger(amount) || amount < MIN_DONATION_ILS || amount > MAX_DONATION_ILS) {
    return fail(`Please enter a whole amount between ₪${MIN_DONATION_ILS} and ₪${MAX_DONATION_ILS.toLocaleString('en-US')}.`);
  }
  const amountAgorot = shekelsToAgorot(amount);

  // --- Optional donor details and dedication --------------------------------------
  const donorName = optionalText(body.donorName, 120);
  const donorEmail = optionalText(body.donorEmail, 254);
  if (donorEmail && !EMAIL_PATTERN.test(donorEmail)) {
    return fail('Please enter a valid email address, or leave it empty.');
  }

  const dedicationType = body.dedicationType ?? null;
  if (dedicationType !== null && !isDedicationType(dedicationType)) {
    return fail('Invalid dedication option.');
  }
  const dedicationName = dedicationType ? optionalText(body.dedicationName, MAX_DEDICATION_LENGTH) : null;
  if (dedicationType && !dedicationName) {
    return fail('Please enter a name for the dedication, or choose "No dedication".');
  }

  // --- Server configuration ---------------------------------------------------------
  let supabase;
  let stripe;
  try {
    supabase = getSupabaseAdmin();
    stripe = getStripe();
  } catch (error) {
    console.error('[Checkout] Server is not configured:', (error as Error).message);
    return fail('Donations are temporarily unavailable. Please try again later.', 503);
  }

  // --- Validate the location against Supabase (never trust the browser) -------------
  let locationId: string | null = null;
  let locationName: string | null = null;

  if (donationType === 'location') {
    if (!isUuid(body.locationId)) {
      return fail('Please choose a valid location.');
    }

    const { data: location, error } = await supabase
      .from('locations')
      .select('id,name,status,show_publicly')
      .eq('id', body.locationId)
      .maybeSingle();

    if (error) {
      console.error('[Checkout] Location lookup failed:', error.message);
      return fail('We could not verify the location. Please try again.', 500);
    }
    if (!location || !isDonatableLocation(location)) {
      return fail('This location is not available for donations. Please choose another location.');
    }

    locationId = location.id;
    locationName = location.name;
  }

  // --- 1) Record the donation as pending -------------------------------------------
  const { data: donation, error: insertError } = await supabase
    .from('donations')
    .insert({
      location_id: locationId,
      amount: amountAgorot,
      currency: DONATION_CURRENCY,
      donor_name: donorName,
      donor_email: donorEmail,
      dedication: dedicationName,
      dedication_type: dedicationType,
      payment_status: 'pending',
    })
    .select('id')
    .single();

  if (insertError || !donation) {
    console.error('[Checkout] Could not create donation record:', insertError?.message);
    return fail('We could not start your donation. Please try again.', 500);
  }

  // --- 2) Create the Stripe Checkout Session ----------------------------------------
  const siteUrl = getSiteUrl(request);
  const productName = locationName ? `Donation – ${locationName}` : "Donation – Be'er Yosef (project-wide)";
  const dedicationText = dedicationType && dedicationName ? `${DEDICATION_LABELS[dedicationType]} ${dedicationName}` : null;

  // This metadata is how the webhook links the payment back to this exact donation and location.
  const metadata = {
    donation_id: donation.id,
    location_id: locationId ?? '',
    donation_type: donationType,
  };

  try {
    const session = await stripe.checkout.sessions.create(
      {
        mode: 'payment',
        submit_type: 'donate',
        client_reference_id: donation.id,
        customer_email: donorEmail ?? undefined,
        line_items: [
          {
            quantity: 1,
            price_data: {
              currency: DONATION_CURRENCY,
              unit_amount: amountAgorot,
              product_data: {
                name: productName,
                ...(dedicationText ? { description: dedicationText } : {}),
              },
            },
          },
        ],
        metadata,
        payment_intent_data: {
          metadata,
          description: dedicationText ? `${productName} (${dedicationText})` : productName,
        },
        // Unfinished checkouts expire after 1 hour (Stripe then sends checkout.session.expired).
        expires_at: Math.floor(Date.now() / 1000) + 60 * 60,
        success_url: `${siteUrl}/donate/success?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: locationId
          ? `${siteUrl}/donate/cancelled?location=${encodeURIComponent(locationId)}`
          : `${siteUrl}/donate/cancelled`,
      },
      { idempotencyKey: `donation-checkout-${donation.id}` },
    );

    if (!session.url) throw new Error('Stripe did not return a checkout URL.');

    // --- 3) Save the session id on the donation -----------------------------------
    const { error: updateError } = await supabase
      .from('donations')
      .update({ stripe_checkout_session_id: session.id })
      .eq('id', donation.id);

    if (updateError) {
      // Not fatal: the webhook finds the donation through metadata.donation_id and saves the session id then.
      console.error('[Checkout] Could not save session id:', updateError.message);
    }

    return Response.json({ url: session.url });
  } catch (error) {
    console.error('[Checkout] Stripe session creation failed:', (error as Error).message);
    await supabase.from('donations').update({ payment_status: 'failed' }).eq('id', donation.id);
    return fail('We could not connect to our payment provider. Please try again.', 502);
  }
}
