💄 Mega's Makeover — Luxury Salon & Bridal at Home

A mobile-first, luxury service booking platform and studio management system built for Mega's Makeover. Designed with an Urban Company-inspired booking experience, featuring doorstep GPS map pinning, real-time Google Calendar slot availability, automatic calendar event creation, and a separate password-protected Admin CMS.

✨ Key Features

1. Customer Storefront (Mobile-First Luxury UI)

Light Luxury Aesthetic: Warm ivory (#FDFCFB), soft blush (#FAF5F2), espresso typography (#1F1A17), and rose-burgundy (#9D2B48) accents.

Top Hero Offer Banner: Full-width promotional banner with one-tap promo code application (BRIDAL20).

3-Column Service Browser: Sticky category grid (Select a service), rich service cards with ratings/durations/highlights, live search, and sticky cart summary.

Interactive Doorstep GPS Map Pinning: Powered by Leaflet.js + Esri World Street Map with high-accuracy device GPS lock, draggable pin, street/area search, and Google Maps link parser.

Google Calendar Slot Sync: Displays real-time Available vs Booked slots across a 14-day date strip.

Pending-by-Default Booking Flow: Customer submissions create a Pending booking request and display a clean confirmation receipt.

2. Separate Studio Admin Dashboard (/#admin)

Password-Protected Portal: Accessible exclusively via /#admin without exposing credentials on the public storefront.

Live Booking Management & Ring Alerts: Plays an audible studio chime and triggers a visual alert banner whenever a new Pending booking arrives, with one-click Open Exact Doorstep Pin (Google Maps) and status controls (Pending, Confirmed, Completed, Cancelled).

Google Calendar & Slot Manager: Includes a ready-to-deploy Google Apps Script webhook bridge for automatic calendar event creation and a manual date/slot blocker.

Catalog & Offer CMS: Add/delete services, update pricing/durations, customize the hero offer banner, and change the studio admin password.

Supabase Cloud Sync: Real-time PostgreSQL persistence with a built-in 1-click SQL schema generator.

📁 Project Structure

megas-makeover/
├── package.json
├── next.config.mjs
├── postcss.config.mjs
├── tailwind.config.ts
├── tsconfig.json
├── README.md
└── src/
    ├── types/
    │   └── salon.ts                # TypeScript interfaces for Services, Bookings & Config
    ├── lib/
    │   ├── defaultData.ts          # Default bridal/salon catalog, categories & time slots
    │   └── supabase.ts             # Supabase client, SQL schema & Google Calendar bridge
    ├── components/
    │   ├── LocationPinMap.tsx      # Interactive Leaflet + Esri GPS doorstep pin selector
    │   └── AdminDashboard.tsx      # Password-protected Studio Command Center (#admin)
    └── app/
        ├── globals.css             # Tailwind directives, Leaflet styles & luxury fonts
        ├── layout.tsx              # Root Next.js layout & SEO metadata
        └── page.tsx                # Main storefront, cart & doorstep booking modal


🚀 Getting Started

1. Local Development

npm install
npm run dev


Open http://localhost:3000 for the customer storefront, or http://localhost:3000/#admin for the Studio Admin Dashboard.

2. Deploy to Vercel

Push this repository to GitHub.

Import the repository into Vercel and click Deploy.

Once live, navigate to https://your-domain.vercel.app/#admin to configure your Supabase credentials and Google Calendar webhook URL.

🗄️ Supabase & Google Calendar Setup

Supabase: Open Admin Dashboard → Supabase Cloud Sync, copy the SQL Schema, and run it in your Supabase SQL Editor. Paste your Project URL and Anon Public Key back into the Admin Panel.

Google Calendar Auto-Sync: Open Admin Dashboard → Google Calendar & Slots, copy the Apps Script code, deploy it at script.new as a Web App (Execute as: Me, Who has access: Anyone), and save the generated Web App URL in the Admin Panel.

© Mega's Makeover — Luxury Salon and Bridal at Home