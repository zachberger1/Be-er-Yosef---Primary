'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

// While a donation is still 'pending' (Stripe's webhook has not arrived yet),
// re-load the success page data every few seconds, up to a limit.
export default function RefreshWhilePending({ intervalMs = 3000, maxAttempts = 10 }: { intervalMs?: number; maxAttempts?: number }) {
    const router = useRouter();

    useEffect(() => {
        let attempts = 0;
        const timer = setInterval(() => {
            attempts += 1;
            router.refresh();
            if (attempts >= maxAttempts) clearInterval(timer);
        }, intervalMs);
        return () => clearInterval(timer);
    }, [router, intervalMs, maxAttempts]);

    return null;
}
