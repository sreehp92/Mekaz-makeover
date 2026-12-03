/* ============================================================================
   FILE: setup.js (Auto-Fills All Missing & 0-Byte Files for Mega's Makeover)
   VERSION: v1.0.0
   ============================================================================ */

const fs = require('fs');
const path = require('path');

const files = {
  'tailwind.config.ts': `import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        ivory: '#FDFCFB',
        blush: '#FAF5F2',
        champagne: '#F3E8E2',
        espresso: '#1F1A17',
        burgundy: {
          DEFAULT: '#9D2B48',
          dark: '#7D1E37',
          light: '#FDF2F4',
        },
        gold: {
          DEFAULT: '#C59B48',
          light: '#FBF6EC',
        },
      },
      fontFamily: {
        serif: ['Playfair Display', 'Georgia', 'serif'],
        sans: ['Plus Jakarta Sans', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

export default config;
`,

  'src/app/globals.css': `@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,600;0,700;1,600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap');
@import 'leaflet/dist/leaflet.css';

@tailwind base;
@tailwind components;
@tailwind utilities;

:root {
  --bg-ivory: #FDFCFB;
  --text-espresso: #1F1A17;
  --accent-burgundy: #9D2B48;
  --accent-gold: #C59B48;
}

body {
  background-color: var(--bg-ivory);
  color: var(--text-espresso);
  font-family: 'Plus Jakarta Sans', sans-serif;
  -webkit-font-smoothing: antialiased;
}

h1, h2, .font-luxury {
  font-family: 'Playfair Display', Georgia, serif;
}

.no-scrollbar::-webkit-scrollbar {
  display: none;
}
.no-scrollbar {
  -ms-overflow-style: none;
  scrollbar-width: none;
}

.leaflet-container {
  z-index: 10 !important;
  border-radius: 0.75rem;
}
`,

  'src/types/salon.ts': `export interface ServiceCategory {
  id: string;
  name: string;
  badge?: string;
  iconUrl: string;
  sortOrder: number;
}

export interface SalonService {
  id: string;
  categoryId: string;
  title: string;
  badge?: string;
  rating: number;
  reviewsCount: string;
  price: number;
  mrp: number;
  duration: string;
  highlights: string[];
  description: string;
  imageUrl: string;
  isBannerCard?: boolean;
  active: boolean;
}

export interface ExactLocationPin {
  lat: number;
  lng: number;
  accuracyMeters?: number;
  resolvedAddress?: string;
  googleMapsUrl: string;
}

export type BookingStatus = 'Pending' | 'Confirmed' | 'Completed' | 'Cancelled';

export interface CartItem {
  service: SalonService;
  qty: number;
}

export interface BookingRecord {
  id: string;
  createdAt: string;
  customerName: string;
  phone: string;
  address: string;
  locationPin: ExactLocationPin;
  date: string;
  timeSlot: string;
  items: {
    id: string;
    title: string;
    qty: number;
    price: number;
    duration: string;
  }[];
  subtotal: number;
  discount: number;
  totalAmount: number;
  couponApplied?: string;
  status: BookingStatus;
  calendarSynced: boolean;
}

export interface StoreConfig {
  brandName: string;
  tagline: string;
  heroOfferTag: string;
  heroOfferTitle: string;
  heroOfferSubtitle: string;
  promoCode: string;
  discountPercent: number;
  maxDiscountAmount: number;
  promisePoints: string[];
  adminPasswordHash: string;
  googleCalendarId: string;
  googleApiKey: string;
  appsScriptWebhookUrl: string;
  manualBlockedSlots: Record<string, string[]>;
  supabaseUrl: string;
  supabaseAnonKey: string;
}
`,

  'src/lib/defaultData.ts': `import { ServiceCategory, SalonService, StoreConfig } from '@/types/salon';

export const DEFAULT_STORE_CONFIG: StoreConfig = {
  brandName: "Mega's Makeover",
  tagline: 'Luxury Salon and Bridal at Home',
  heroOfferTag: 'LIMITED TIME OFFER',
  heroOfferTitle: 'Bridal & Glow 20% OFF',
  heroOfferSubtitle: 'Luxury doorstep bridal makeup, Korean glass facials & organic rituals',
  promoCode: 'BRIDAL20',
  discountPercent: 20,
  maxDiscountAmount: 1500,
  promisePoints: [
    'Certified Senior Bridal & Skin Artists',
    '100% Hygienic Single-Use Luxury Kits',
    'International MAC, Huda & Korean Formulations',
  ],
  adminPasswordHash: 'mega2026',
  googleCalendarId: '',
  googleApiKey: '',
  appsScriptWebhookUrl: '',
  manualBlockedSlots: {},
  supabaseUrl: '',
  supabaseAnonKey: '',
};

export const DEFAULT_CATEGORIES: ServiceCategory[] = [
  {
    id: 'cat-bridal',
    name: 'Bridal & Party Makeup',
    badge: 'SIGNATURE',
    iconUrl: 'https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?w=300&q=80',
    sortOrder: 1,
  },
  {
    id: 'cat-packages',
    name: 'Super Saver Packages',
    badge: '20% OFF',
    iconUrl: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=300&q=80',
    sortOrder: 2,
  },
  {
    id: 'cat-facial',
    name: 'Korean & Glow Facials',
    iconUrl: 'https://images.unsplash.com/photo-1512290923902-8a9f81dc236c?w=300&q=80',
    sortOrder: 3,
  },
  {
    id: 'cat-waxing',
    name: 'Rica & Roll-On Waxing',
    iconUrl: 'https://images.unsplash.com/photo-1560750588-73207b1ef5b8?w=300&q=80',
    sortOrder: 4,
  },
  {
    id: 'cat-manipedi',
    name: 'Spa Pedicure & Manicure',
    iconUrl: 'https://images.unsplash.com/photo-1519415510236-718bdfcd89c8?w=300&q=80',
    sortOrder: 5,
  },
  {
    id: 'cat-hair',
    name: 'Hair Spa & Styling',
    iconUrl: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=300&q=80',
    sortOrder: 6,
  },
];

export const DEFAULT_SERVICES: SalonService[] = [
  {
    id: 'srv-hd-bridal',
    categoryId: 'cat-bridal',
    title: 'Royal HD Airbrush Bridal Makeover',
    badge: 'BRIDAL SIGNATURE',
    rating: 4.96,
    reviewsCount: '1.8K',
    price: 12499,
    mrp: 15999,
    duration: '3 hrs',
    highlights: [
      'Waterproof HD Airbrush finish with MAC & Huda Beauty',
      'Complimentary saree draping, hair extensions & floral styling',
    ],
    description: 'Complete doorstep bridal transformation tailored for photography and long-lasting radiance.',
    imageUrl: 'https://images.unsplash.com/photo-1595476108010-b4d1f102b1b1?w=900&q=80',
    isBannerCard: true,
    active: true,
  },
  {
    id: 'srv-party-glam',
    categoryId: 'cat-bridal',
    title: 'Guest & Sangeet Soft Glam Makeup',
    badge: 'BESTSELLER',
    rating: 4.89,
    reviewsCount: '3.4K',
    price: 2999,
    mrp: 3999,
    duration: '90 mins',
    highlights: [
      'Dewy party base, lashes, hair curling/braid & saree pleating',
      'Skin-prep hydration serum included',
    ],
    description: 'Effortless evening glam at your home or wedding venue.',
    imageUrl: 'https://images.unsplash.com/photo-1516975080664-ed2fc6a32937?w=500&q=80',
    isBannerCard: false,
    active: true,
  },
  {
    id: 'srv-prebridal-pkg',
    categoryId: 'cat-packages',
    title: 'Complete Pre-Bridal Radiance Package',
    badge: 'SAVE ₹1,400',
    rating: 4.92,
    reviewsCount: '2.9K',
    price: 4599,
    mrp: 5999,
    duration: '3 hrs 30 mins',
    highlights: [
      'Korean Glass Facial + Full Arms & Legs Rica Waxing',
      'Rose Quartz Spa Pedicure + Full Body De-Tan Polish',
    ],
    description: 'All-in-one pre-wedding head-to-toe glow ritual in a single doorstep session.',
    imageUrl: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=900&q=80',
    isBannerCard: true,
    active: true,
  },
  {
    id: 'srv-korean-facial',
    categoryId: 'cat-facial',
    title: 'Korean Glass Skin Hydration Facial',
    badge: 'TRENDING',
    rating: 4.91,
    reviewsCount: '6.2K',
    price: 1799,
    mrp: 2399,
    duration: '75 mins',
    highlights: [
      '8-step hyaluronic & rice-water infusion with ultrasonic glow',
      'Includes 15-min neck, shoulder & lymphatic face massage',
    ],
    description: 'Deep hydration and instant luminosity for dull or dehydrated skin.',
    imageUrl: 'https://images.unsplash.com/photo-1512290923902-8a9f81dc236c?w=500&q=80',
    isBannerCard: false,
    active: true,
  },
  {
    id: 'srv-rica-wax',
    categoryId: 'cat-waxing',
    title: 'White Chocolate Rica Full Arms & Legs',
    badge: 'PAINLESS',
    rating: 4.87,
    reviewsCount: '8.5K',
    price: 1149,
    mrp: 1499,
    duration: '60 mins',
    highlights: [
      'Italian liposoluble Rica wax + underarms & eyebrow threading',
      'Post-wax soothing aloe & argan oil recovery',
    ],
    description: 'Gentle hair removal that removes tan and leaves skin silky smooth.',
    imageUrl: 'https://images.unsplash.com/photo-1560750588-73207b1ef5b8?w=500&q=80',
    isBannerCard: false,
    active: true,
  },
  {
    id: 'srv-candle-pedi',
    categoryId: 'cat-manipedi',
    title: 'Warm Candle & Himalayan Salt Pedicure',
    badge: 'RELAXING',
    rating: 4.88,
    reviewsCount: '4.1K',
    price: 1099,
    mrp: 1399,
    duration: '60 mins',
    highlights: [
      'Shea butter warm candle massage + callus smoothing',
      'Cuticle care, scrub & gel-finish nail polish',
    ],
    description: 'Soothing aromatherapy foot care ritual for tired feet.',
    imageUrl: 'https://images.unsplash.com/photo-1519415510236-718bdfcd89c8?w=500&q=80',
    isBannerCard: false,
    active: true,
  },
];

export const DAILY_TIME_SLOTS: string[] = [
  '09:30 AM',
  '11:00 AM',
  '12:30 PM',
  '02:00 PM',
  '03:30 PM',
  '05:00 PM',
  '06:30 PM',
];
`,

  'src/lib/supabase.ts': `import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { BookingRecord, SalonService, ServiceCategory, StoreConfig } from '@/types/salon';

export function getSupabaseClient(url?: string, anonKey?: string): SupabaseClient | null {
  const finalUrl = url || process.env.NEXT_PUBLIC_SUPABASE_URL || '';
  const finalKey = anonKey || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
  if (!finalUrl || !finalKey || !finalUrl.startsWith('http')) return null;
  return createClient(finalUrl, finalKey);
}

export const SUPABASE_SQL_SCHEMA = \`-- Run this in your Supabase SQL Editor
CREATE TABLE IF NOT EXISTS megas_store_state (
  id TEXT PRIMARY KEY DEFAULT 'main',
  config JSONB NOT NULL,
  categories JSONB NOT NULL,
  services JSONB NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS megas_bookings (
  id TEXT PRIMARY KEY,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  customer_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  address TEXT NOT NULL,
  location_pin JSONB NOT NULL,
  date TEXT NOT NULL,
  time_slot TEXT NOT NULL,
  items JSONB NOT NULL,
  subtotal NUMERIC NOT NULL,
  discount NUMERIC NOT NULL,
  total_amount NUMERIC NOT NULL,
  coupon_applied TEXT,
  status TEXT NOT NULL DEFAULT 'Pending',
  calendar_synced BOOLEAN DEFAULT FALSE
);

ALTER TABLE megas_store_state ENABLE ROW LEVEL SECURITY;
ALTER TABLE megas_bookings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public Read Store" ON megas_store_state FOR SELECT USING (true);
CREATE POLICY "Public Write Store" ON megas_store_state FOR ALL USING (true);
CREATE POLICY "Public Insert Booking" ON megas_bookings FOR INSERT WITH CHECK (true);
CREATE POLICY "Public Read Booking" ON megas_bookings FOR SELECT USING (true);
CREATE POLICY "Public Update Booking" ON megas_bookings FOR UPDATE USING (true);
\`;

export const GOOGLE_CALENDAR_APPS_SCRIPT = \`// Paste in script.new -> Deploy as Web App (Execute as: Me, Access: Anyone)
function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents);
    var cal = CalendarApp.getDefaultCalendar();
    var startTime = new Date(data.startIso);
    var endTime = new Date(startTime.getTime() + (data.durationMins || 90) * 60000);
    
    var title = "💄 " + data.customerName + " - " + data.servicesSummary;
    var description = 
      "Client: " + data.customerName + "\\\\n" +
      "Phone: " + data.phone + "\\\\n" +
      "Address: " + data.address + "\\\\n" +
      "Exact GPS Pin: " + data.googleMapsUrl + "\\\\n" +
      "Services: " + data.servicesSummary + "\\\\n" +
      "Total: ₹" + data.totalAmount + " (Status: Pending Confirmation)";

    var event = cal.createEvent(title, startTime, endTime, {
      description: description,
      location: data.address
    });
    event.addPopupReminder(30);
    event.addPopupReminder(10);

    return ContentService.createTextOutput(JSON.stringify({ ok: true, eventId: event.getId() }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ ok: false, error: err.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}\`;

export async function pushBookingToCloudAndCalendar(
  booking: BookingRecord,
  config: StoreConfig
): Promise<{ supabaseSaved: boolean; calendarSaved: boolean }> {
  let supabaseSaved = false;
  let calendarSaved = false;

  const sb = getSupabaseClient(config.supabaseUrl, config.supabaseAnonKey);
  if (sb) {
    const { error } = await sb.from('megas_bookings').insert({
      id: booking.id,
      created_at: booking.createdAt,
      customer_name: booking.customerName,
      phone: booking.phone,
      address: booking.address,
      location_pin: booking.locationPin,
      date: booking.date,
      time_slot: booking.timeSlot,
      items: booking.items,
      subtotal: booking.subtotal,
      discount: booking.discount,
      total_amount: booking.totalAmount,
      coupon_applied: booking.couponApplied || '',
      status: 'Pending',
      calendar_synced: false,
    });
    if (!error) supabaseSaved = true;
  }

  if (config.appsScriptWebhookUrl && config.appsScriptWebhookUrl.startsWith('http')) {
    try {
      const startIso = convertSlotToIso(booking.date, booking.timeSlot);
      await fetch(config.appsScriptWebhookUrl, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: booking.customerName,
          phone: booking.phone,
          address: booking.address,
          googleMapsUrl: booking.locationPin.googleMapsUrl,
          servicesSummary: booking.items.map((i) => \`\${i.qty}x \${i.title}\`).join(', '),
          totalAmount: booking.totalAmount,
          startIso,
          durationMins: 90,
        }),
      });
      calendarSaved = true;
    } catch {
      calendarSaved = false;
    }
  }

  return { supabaseSaved, calendarSaved };
}

function convertSlotToIso(dateStr: string, slotStr: string): string {
  const [time, modifier] = slotStr.split(' ');
  let [hours, minutes] = time.split(':').map(Number);
  if (modifier === 'PM' && hours < 12) hours += 12;
  if (modifier === 'AM' && hours === 12) hours = 0;
  return \`\${dateStr}T\${String(hours).padStart(2, '0')}:\${String(minutes).padStart(2, '0')}:00\`;
}

export async function saveStoreConfigToSupabase(
  config: StoreConfig,
  categories: ServiceCategory[],
  services: SalonService[]
) {
  const sb = getSupabaseClient(config.supabaseUrl, config.supabaseAnonKey);
  if (!sb) return;
  await sb.from('megas_store_state').upsert({
    id: 'main',
    config,
    categories,
    services,
    updated_at: new Date().toISOString(),
  });
}
`
};

for (const [relPath, content] of Object.entries(files)) {
  const fullPath = path.join(__dirname, relPath);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, content, 'utf8');
  console.log('✅ Filled:', relPath);
}

console.log('\\n🎉 All missing & 0-byte files are now filled! Ready to push to GitHub.');