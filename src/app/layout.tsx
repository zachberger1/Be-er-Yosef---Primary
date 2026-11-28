import type { Metadata } from 'next';
import './globals.css';
import PublicChrome from '@/components/PublicChrome';

export const metadata: Metadata = {
  title: {
    default: "Be'er Yosef | Clean Water, Accessible Everywhere",
    template: "%s | Be'er Yosef",
  },
  description:
    "Be'er Yosef brings free, filtered drinking water to busy public transportation locations throughout Jerusalem.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body><PublicChrome>{children}</PublicChrome></body>
    </html>
  );
}
