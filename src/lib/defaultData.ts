/* ============================================================================
   FILE: src/lib/defaultData.ts
   PROJECT: Mega's Makeover — Luxury Salon and Bridal at Home
   VERSION: v1.1.0 (Live Supabase Cloud Connected)
   ============================================================================ */

import { ServiceCategory, SalonService, StoreConfig } from '@/types/salon';

/* === START: DEFAULT STORE CONFIGURATION === */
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
  supabaseUrl: 'https://jpkccwnwgmfqgzbnxlwq.supabase.co',
  supabaseAnonKey: 'sb_publishable_XNmHnp2wfjyEW44Ky1UUKQ_e5TkwsW5',
};
/* === END: DEFAULT STORE CONFIGURATION === */

/* === START: DEFAULT CATEGORIES === */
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
/* === END: DEFAULT CATEGORIES === */

/* === START: DEFAULT SERVICES === */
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
/* === END: DEFAULT SERVICES === */

/* === START: STANDARD DAILY TIME SLOTS === */
export const DAILY_TIME_SLOTS: string[] = [
  '09:30 AM',
  '11:00 AM',
  '12:30 PM',
  '02:00 PM',
  '03:30 PM',
  '05:00 PM',
  '06:30 PM',
];
/* === END: STANDARD DAILY TIME SLOTS === */
