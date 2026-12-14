import type { Metadata } from 'next';
import Link from 'next/link';
import { XCircle } from 'lucide-react';
import { isUuid } from '@/lib/donation-config';

export const metadata: Metadata = {
  title: 'Donation cancelled',
  robots: { index: false },
};

type CancelledPageProps = {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

export default async function DonationCancelledPage({ searchParams }: CancelledPageProps) {
  const params = await searchParams;
  const location = typeof params.location === 'string' && isUuid(params.location) ? params.location : null;

  // Keep the same location selected when the visitor goes back to the donate page.
  const backToDonate = location ? `/donate?location=${encodeURIComponent(location)}` : '/donate';

  return (
    <>
      <section className="page-hero page-hero-donate">
        <div className="container page-hero-content">
          <span className="section-eyebrow section-eyebrow-light">CHECKOUT CANCELLED</span>
          <h1>
            No problem.
            <br />
            <span>You can come back anytime.</span>
          </h1>
        </div>
      </section>

      <section className="section section-white">
        <div className="container">
          <div className="donation-result">
            <div className="donation-result-icon"><XCircle /></div>
            <h2>Your checkout was cancelled</h2>
            <p>No payment was taken. If something went wrong, you can try again below.</p>
            <div className="donation-result-actions">
              <Link href={backToDonate} className="button button-primary">Return to donation page</Link>
              <Link href="/" className="text-link">Back to home</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
