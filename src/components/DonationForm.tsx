'use client';

import { useState } from 'react';
import type { DonatableLocation } from '@/lib/donation-data';
import {
    DEDICATION_LABELS,
    MAX_DEDICATION_LENGTH,
    MAX_DONATION_ILS,
    MIN_DONATION_ILS,
    type DedicationType,
} from '@/lib/donation-config';

type DonationFormProps = {
    locations: DonatableLocation[];
    locationsAvailable: boolean;
    initialLocationId: string;
    initialType: 'general' | 'location';
    locationError: string;
    suggestedAmounts: number[];
};

export default function DonationForm({
    locations,
    locationsAvailable,
    initialLocationId,
    initialType,
    locationError,
    suggestedAmounts,
}: DonationFormProps) {
    const defaultAmount = suggestedAmounts.includes(36) ? 36 : suggestedAmounts[0];

    const [type, setType] = useState<'general' | 'location'>(initialType);
    // Empty string = nothing chosen yet. There is deliberately NO default location.
    const [locationId, setLocationId] = useState(initialLocationId);
    const [locationMessage, setLocationMessage] = useState(locationError);
    const [amount, setAmount] = useState(defaultAmount ? String(defaultAmount) : 'custom');
    const [custom, setCustom] = useState('');
    const [dedicationType, setDedicationType] = useState<'' | DedicationType>('');
    const [dedicationName, setDedicationName] = useState('');
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const chosen = amount === 'custom' ? custom : amount;
    const chosenNumber = Number(chosen);
    const chosenIsValid =
        chosen !== '' &&
        Number.isInteger(chosenNumber) &&
        chosenNumber >= MIN_DONATION_ILS &&
        chosenNumber <= MAX_DONATION_ILS;

    const selectedLocation = locations.find((location) => location.id === locationId);

    async function submit(e: React.FormEvent) {
        e.preventDefault();
        setError('');

        if (type === 'location' && !selectedLocation) {
            setError('Please choose a location for your donation.');
            return;
        }
        if (!chosenIsValid) {
            setError(
                `Please enter a whole amount between ₪${MIN_DONATION_ILS} and ₪${MAX_DONATION_ILS.toLocaleString('en-US')}.`
            );
            return;
        }
        if (dedicationType && !dedicationName.trim()) {
            setError(`Please enter a name for "${DEDICATION_LABELS[dedicationType]}", or choose "No dedication".`);
            return;
        }

        setSubmitting(true);
        try {
            const response = await fetch('/api/donations/checkout', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    donationType: type,
                    locationId: type === 'location' ? locationId : null,
                    amount: chosenNumber,
                    donorName: name.trim() || null,
                    donorEmail: email.trim() || null,
                    dedicationType: dedicationType || null,
                    dedicationName: dedicationType ? dedicationName.trim() : null,
                }),
            });
            const data = (await response.json().catch(() => ({}))) as { url?: string; error?: string };

            if (!response.ok || !data.url) {
                setError(data.error || 'Something went wrong starting checkout. Please try again.');
                setSubmitting(false);
                return;
            }

            // Hand over to Stripe Checkout.
            window.location.assign(data.url);
        } catch {
            setError('We could not reach the server. Please check your connection and try again.');
            setSubmitting(false);
        }
    }

    return (
        <form className="donation-form" onSubmit={submit} noValidate>
            <div className="donation-toggle">
                <button
                    type="button"
                    className={type === 'general' ? 'selected' : ''}
                    onClick={() => setType('general')}
                >
                    Project-wide
                </button>
                <button
                    type="button"
                    className={type === 'location' ? 'selected' : ''}
                    onClick={() => setType('location')}
                >
                    Specific location
                </button>
            </div>

            {type === 'location' && (
                <label className="field">
                    <span>Choose a location</span>

                    {locationMessage && (
                        <span className="form-error" role="alert">
                            {locationMessage}
                        </span>
                    )}

                    {locations.length > 0 ? (
                        <select
                            value={locationId}
                            onChange={(e) => {
                                setLocationId(e.target.value);
                                setLocationMessage('');
                            }}
                        >
                            <option value="" disabled>
                                Select a location…
                            </option>
                            {locations.map((location) => (
                                <option key={location.id} value={location.id}>
                                    {location.address ? `${location.name} — ${location.address}` : location.name}
                                </option>
                            ))}
                        </select>
                    ) : (
                        <span className="form-error">
                            {locationsAvailable
                                ? 'No locations are accepting donations right now. You can still make a project-wide donation.'
                                : 'We could not load our locations right now. Please refresh the page or make a project-wide donation.'}
                        </span>
                    )}
                </label>
            )}

            <div className="field">
                <span>Donation amount (₪ ILS)</span>
                <div className="amount-grid">
                    {suggestedAmounts.map((n) => (
                        <button
                            type="button"
                            key={n}
                            className={amount === String(n) ? 'amount-selected' : ''}
                            onClick={() => {
                                setAmount(String(n));
                                setCustom('');
                            }}
                        >
                            ₪{n}
                        </button>
                    ))}
                    <button
                        type="button"
                        className={amount === 'custom' ? 'amount-selected' : ''}
                        onClick={() => setAmount('custom')}
                    >
                        Custom
                    </button>
                </div>

                {amount === 'custom' && (
                    <input
                        type="number"
                        inputMode="numeric"
                        min={MIN_DONATION_ILS}
                        max={MAX_DONATION_ILS}
                        step="1"
                        placeholder={`Enter amount in shekels (minimum ₪${MIN_DONATION_ILS})`}
                        aria-label="Custom amount in shekels"
                        value={custom}
                        onChange={(e) => setCustom(e.target.value)}
                    />
                )}
            </div>

            <div className="form-grid">
                <label className="field">
                    <span>
                        Dedication <small className="field-optional">(optional)</small>
                    </span>
                    <select
                        value={dedicationType}
                        onChange={(e) => setDedicationType(e.target.value as '' | DedicationType)}
                    >
                        <option value="">No dedication</option>
                        <option value="in_memory_of">{DEDICATION_LABELS.in_memory_of}</option>
                        <option value="in_honor_of">{DEDICATION_LABELS.in_honor_of}</option>
                    </select>
                </label>

                {dedicationType && (
                    <label className="field">
                        <span>{DEDICATION_LABELS[dedicationType]}</span>
                        <input
                            value={dedicationName}
                            onChange={(e) => setDedicationName(e.target.value)}
                            placeholder="Name"
                            maxLength={MAX_DEDICATION_LENGTH}
                        />
                    </label>
                )}
            </div>

            <div className="form-grid">
                <label className="field">
                    <span>
                        Your name <small className="field-optional">(optional)</small>
                    </span>
                    <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Name" maxLength={120} />
                </label>

                <label className="field">
                    <span>
                        Email <small className="field-optional">(optional)</small>
                    </span>
                    <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Email address"
                        maxLength={254}
                    />
                </label>
            </div>

            {error && (
                <p className="form-error" role="alert">
                    {error}
                </p>
            )}

            <button className="button button-primary donate-submit" type="submit" disabled={submitting}>
                {submitting
                    ? 'Redirecting to secure checkout…'
                    : `Continue to donate${chosenIsValid ? ` ₪${chosenNumber.toLocaleString('en-US')}` : ''}`}
            </button>

            <p className="secure-note">You will complete your payment securely on Stripe.</p>
        </form>
    );
}
