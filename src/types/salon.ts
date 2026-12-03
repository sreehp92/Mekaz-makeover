export interface ServiceCategory {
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
