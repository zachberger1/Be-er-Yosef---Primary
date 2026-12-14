import type { Metadata } from 'next';
import Link from 'next/link';
import { CheckCircle2, Clock, XCircle } from 'lucide-react';
import RefreshWhilePending from '@/components/RefreshWhilePending';
import { getSupabaseAdmin } from '@/lib/supabase-admin';
import { DEDICATION_LABELS, agorotToShekels, isDedicationType } from '@/lib/donation-config';
import { money } from '@/lib/locations';

export const metadata: Metadata = {
  title: 'Thank you',
  robots: { index: false },
};

type SuccessPageProps = {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

type DonationSummary = {
  amount: number;
  currency: string;
  payment_status: string;
  dedication: string | null;
  dedication_type: string | null;
  location_id: string | null;
  locations: { name: string } | { name: string }[] | null;
};

// Stripe session ids look like "cs_test_..." or "cs_live_...".
const SESSION_ID_PATTERN = /^cs_[A-Za-z0-9_]+$/;

async function loadDonation(sessionId: string): Promise<DonationSummary | null | 'error'> {
  try {
    const { data, error } = await getSupabaseAdmin()
      .from('donations')
      .select('amount,currency,payment_status,dedication,dedication_type,location_id,locations(name)')
      .eq('stripe_checkout_session_id', sessionId)
      .maybeSingle();
    if (error) {
      console.error('[Success page] Lookup failed:', error.message);
      return 'error';
    }
    return (data as DonationSummary | null) ?? null;
  } catch (error) {
    console.error('[Success page]', (error as Error).message);
    return 'error';
  }
}

export default async function DonationSuccessPage({ searchParams }: SuccessPageProps) {
  const params = await searchParams;
  const sessionId = typeof params.session_id === 'string' ? params.session_id : '';
  const donation = SESSION_ID_PATTERN.test(sessionId) ? await loadDonation(sessionId) : null;

  let content: React.ReactNode;

  if (donation === 'error') {
    content = (
      <>
        <div className="donation-result-icon"><Clock /></div>
        <h2>Thank you for your donation</h2>
        <p>We could not load your donation details right now. If your payment went through, Stripe has emailed you a receipt.</p>
      </>
    );
  } else if (!donation) {
    content = (
      <>
        <div className="donation-result-icon"><XCircle /></div>
        <h2>We couldn&apos;t find this donation</h2>
        <p>This link may be incomplete. If you completed a payment, Stripe has emailed you a receipt.</p>
      </>
    );
  } else {
    const location = Array.isArray(donation.locations) ? donation.locations[0] : donation.locations;
    const toward = donation.location_id ? location?.name ?? 'Selected location' : "Be'er Yosef (project-wide)";
    const dedication =
      donation.dedication && isDedicationType(donation.dedication_type)
        ? `${DEDICATION_LABELS[donation.dedication_type]} ${donation.dedication}`
        : null;

    const summary = (
      <ul className="donation-summary">
        <li><span>Amount</span><strong>{money(agorotToShekels(donation.amount))}</strong></li>
        <li><span>Toward</span><strong>{toward}</strong></li>
        {dedication && <li><span>Dedication</span><strong>{dedication}</strong></li>}
      </ul>
    );

    if (donation.payment_status === 'paid') {
      content = (
        <>
          <div className="donation-result-icon"><CheckCircle2 /></div>
          <h2>Thank you! Your donation was received.</h2>
          <p>Your payment has been confirmed by Stripe. A receipt has been sent to your email.</p>
          {summary}
        </>
      );
    } else if (donation.payment_status === 'pending') {
      content = (
        <>
          <RefreshWhilePending />
          <div className="donation-result-icon"><Clock /></div>
          <h2>Thank you — we&apos;re confirming your payment</h2>
          <p>This usually takes a few seconds. This page will update automatically.</p>
          {summary}
        </>
      );
    } else if (donation.payment_status === 'refunded') {
      content = (
        <>
          <div className="donation-result-icon"><XCircle /></div>
          <h2>This donation was refunded</h2>
          <p>If you have any questions, please contact us.</p>
          {summary}
        </>
      );
    } else {
      content = (
        <>
          <div className="donation-result-icon"><XCircle /></div>
          <h2>Your payment was not completed</h2>
          <p>No donation was recorded. You are welcome to try again.</p>
          {summary}
        </>
      );
    }
  }

  return (
    <>
      <section className="page-hero page-hero-donate">
        <div className="container page-hero-content">
          <span className="section-eyebrow section-eyebrow-light">THANK YOU</span>
          <h1>
            Every drop
            <br />
            <span>makes a difference.</span>
          </h1>
        </div>
      </section>

      <section className="section section-white">
        <div className="container">
          <div className="donation-result">
            {content}
            <div className="donation-result-actions">
              <Link href="/locations" className="button button-primary">See our locations</Link>
              <Link href="/" className="text-link">Back to home</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
