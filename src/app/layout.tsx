/* ============================================================================
   FILE: src/app/layout.tsx
   PROJECT: Mekaz Makeover — Luxury Salon and Bridal at Home
   VERSION: v1.2.0
   ============================================================================ */

import type { Metadata } from 'next';
import './globals.css';

/* === START: SEO METADATA === */
export const metadata: Metadata = {
  title: 'Mekaz Makeover — Luxury Salon and Bridal at Home',
  description:
    'Doorstep bridal makeup, Korean glass facials, Rica waxing & luxury spa rituals at home.',
};
/* === END: SEO METADATA === */

/* === START: ROOT LAYOUT === */
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-ivory text-espresso antialiased">{children}</body>
    </html>
  );
}
/* === END: ROOT LAYOUT === */
