import { Heart, ShieldCheck } from 'lucide-react';
import DonationForm from '@/components/DonationForm';
import { getDonatableLocations, getSuggestedAmounts } from '@/lib/donation-data';
import { isUuid } from '@/lib/donation-config';

type DonatePageProps = {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

export default async function DonatePage({ searchParams }: DonatePageProps) {
  const params = await searchParams;
  const requestedLocation = typeof params.location === 'string' ? params.location.trim() : '';

  // Load every donatable location from Supabase (never a hardcoded list).
  const [locationsResult, suggestedAmounts] = await Promise.all([
    getDonatableLocations(),
    getSuggestedAmounts(),
  ]);

  // Validate the ?location= value against the real database rows.
  // If it is missing or wrong, we show an error — we never pick another location.
  let initialLocationId = '';
  let locationError = '';

  if (requestedLocation) {
    const match = isUuid(requestedLocation)
      ? locationsResult.locations.find((location) => location.id === requestedLocation)
      : undefined;

    if (match) {
      initialLocationId = match.id;
    } else if (!locationsResult.ok) {
      locationError = 'We could not load our locations right now. Please refresh the page or try again shortly.';
    } else {
      locationError = 'The location you selected could not be found or is no longer accepting donations. Please choose a location from the list below.';
    }
  }

  return (
    <>
      <section className="page-hero page-hero-donate">
        <div className="container page-hero-content">
          <span className="section-eyebrow section-eyebrow-light">YOUR SUPPORT MATTERS</span>
          <h1>
            Make a little kindness
            <br />
            <span>go a long way.</span>
          </h1>
          <p>Help bring free filtered drinking water to the people of Jerusalem.</p>
        </div>
      </section>

      <section className="section section-white donate-section">
        <div className="container donate-layout">
          <div className="donate-side">
            <span className="section-eyebrow">MAKE A CONTRIBUTION</span>
            <h2>Every contribution helps move this vision forward.</h2>
            <p>
              Support a specific water station or contribute to the project overall. Together, we can make clean
              drinking water more accessible.
            </p>
            <div className="donate-assurance">
              <span>
                <ShieldCheck size={19} />
              </span>
              <div>
                <strong>Secure giving</strong>
                <p>Payments are processed securely by Stripe. Your card details never touch our website.</p>
              </div>
            </div>
            <div className="donate-assurance">
              <span>
                <Heart size={19} />
              </span>
              <div>
                <strong>Real community impact</strong>
                <p>Your generosity supports installation and access to filtered drinking water.</p>
              </div>
            </div>
          </div>

          <div className="donate-form-panel">
            <DonationForm
              locations={locationsResult.locations}
              locationsAvailable={locationsResult.ok}
              initialLocationId={initialLocationId}
              initialType={requestedLocation ? 'location' : 'general'}
              locationError={locationError}
              suggestedAmounts={suggestedAmounts}
            />
          </div>
        </div>
      </section>
    </>
  );
}
