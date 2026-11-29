'use client';

import { useState } from 'react';
import { useSearchParams } from 'next/navigation';

const options = [25, 50, 100, 180];

export default function DonationForm() {
    const search = useSearchParams();
    const [type, setType] = useState(search.get('location') ? 'location' : 'general');
    const [location, setLocation] = useState(search.get('location') || 'central-station');
    const [amount, setAmount] = useState('50');
    const [custom, setCustom] = useState('');
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [notice, setNotice] = useState('');

    const chosen = amount === 'custom' ? custom : amount;

    function submit(e: React.FormEvent) {
        e.preventDefault();
        setNotice(
            'This donation form is a visual prototype. Secure Stripe checkout will be connected in the payment integration stage. No payment has been taken.'
        );
    }

    return (
        <form className="donation-form" onSubmit={submit}>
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
                    <select value={location} onChange={(e) => setLocation(e.target.value)}>
                        <option value="central-station">Central Bus Station</option>
                        <option value="city-center">City Center</option>
                        <option value="community-stop">Community Transit Stop</option>
                    </select>
                </label>
            )}

            <label className="field">
                <span>Donation amount (USD)</span>
                <div className="amount-grid">
                    {options.map((n) => (
                        <button
                            type="button"
                            key={n}
                            className={amount === String(n) ? 'amount-selected' : ''}
                            onClick={() => {
                                setAmount(String(n));
                                setCustom('');
                            }}
                        >
                            ${n}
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
                        min="1"
                        step="1"
                        placeholder="Enter amount"
                        value={custom}
                        onChange={(e) => setCustom(e.target.value)}
                    />
                )}
            </label>

            <div className="form-grid">
                <label className="field">
                    <span>Your name</span>
                    <input
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Name"
                        required
                    />
                </label>

                <label className="field">
                    <span>Email</span>
                    <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Email address"
                        required
                    />
                </label>
            </div>

            <button className="button button-primary donate-submit" type="submit">
                Continue to donate {chosen && Number(chosen) > 0 ? `$${chosen}` : ''}
            </button>

            <p className="secure-note">
                Secure payment processing will be handled by Stripe when connected.
            </p>

            {notice && (
                <p className="form-notice" role="status">
                    {notice}
                </p>
            )}
        </form>
    );
}