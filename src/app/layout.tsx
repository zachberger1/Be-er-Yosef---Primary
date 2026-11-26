import type { Metadata } from 'next';
import './globals.css';

import Header from '@/components/Header';
import Footer from '@/components/Footer';

export const metadata: Metadata = {
    title: {
        default: "Be'er Yosef | Clean Water, Accessible Everywhere",
        template: "%s | Be'er Yosef",
    },
    description:
        'Be\'er Yosef brings free, filtered drinking water to busy public transportation locations throughout Jerusalem.',
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="en">
            <body>
                <Header />
                <main>{children}</main>
                <Footer />
            </body>
        </html>
    );
}