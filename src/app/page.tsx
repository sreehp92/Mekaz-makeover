/* ============================================================================
   FILE: src/app/page.tsx
   PROJECT: Mega's Makeover — Luxury Salon and Bridal at Home
   VERSION: v1.1.0 (Cross-Device Supabase Real-Time Sync & Auto-Ring)
   ============================================================================ */

'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Minus,
  Plus,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import {
  BookingRecord,
  BookingStatus,
  CartItem,
  ExactLocationPin,
  SalonService,
  ServiceCategory,
  StoreConfig,
} from '@/types/salon';
import {
  DAILY_TIME_SLOTS,
  DEFAULT_CATEGORIES,
  DEFAULT_SERVICES,
  DEFAULT_STORE_CONFIG,
} from '@/lib/defaultData';
import {
  getSupabaseClient,
  pushBookingToCloudAndCalendar,
  saveStoreConfigToSupabase,
} from '@/lib/supabase';
import LocationPinMap from '@/components/LocationPinMap';
import AdminDashboard from '@/components/AdminDashboard';

export default function MegasMakeoverPage() {
  /* === START: CORE APPLICATION STATE === */
  const [config, setConfig] = useState<StoreConfig>(DEFAULT_STORE_CONFIG);
  const [categories, setCategories] = useState<ServiceCategory[]>(DEFAULT_CATEGORIES);
  const [services, setServices] = useState<SalonService[]>(DEFAULT_SERVICES);
  const [bookings, setBookings] = useState<BookingRecord[]>([]);

  const [selectedCategoryId, setSelectedCategoryId] = useState<string>(DEFAULT_CATEGORIES[0].id);
  const [searchQuery, setSearchQuery] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);

  // Booking Modal State
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [bookingSuccessId, setBookingSuccessId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Customer Checkout Fields
  const [selectedDate, setSelectedDate] = useState<string>(() => new Date().toISOString().split('T')[0]);
  const [selectedSlot, setSelectedSlot] = useState<string>('11:00 AM');
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [locationPin, setLocationPin] = useState<ExactLocationPin>({
    lat: 11.0168,
    lng: 76.9558,
    googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=11.0168,76.9558',
  });

  // Hidden Admin View (#admin) & Ring Alert State
  const [isAdminRoute, setIsAdminRoute] = useState(false);
  const [ringAlertActive, setRingAlertActive] = useState(false);
  const knownBookingIdsRef = useRef<Set<string>>(new Set());
  /* === END: CORE APPLICATION STATE === */

  /* === START: AUDIO RING CHIME FOR NEW PENDING BOOKING === */
  const playStudioRingChime = useCallback(() => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioCtx();
      [880, 1108.73, 1318.51].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.22, ctx.currentTime + idx * 0.18);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.18 + 0.55);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + idx * 0.18);
        osc.stop(ctx.currentTime + idx * 0.18 + 0.6);
      });
    } catch {}
  }, []);
  /* === END: AUDIO RING CHIME FOR NEW PENDING BOOKING === */

  /* === START: REAL-TIME SUPABASE CLOUD FETCH & SYNC === */
  const syncFromSupabase = useCallback(
    async (activeCfg: StoreConfig, triggerRingOnNew: boolean) => {
      const sb = getSupabaseClient(activeCfg.supabaseUrl, activeCfg.supabaseAnonKey);
      if (!sb) return;

      // 1. Fetch shared store settings/services
      const { data: stateRow } = await sb
        .from('megas_store_state')
        .select('*')
        .eq('id', 'main')
        .maybeSingle();

      if (stateRow) {
        if (stateRow.config) {
          setConfig((prev) => ({
            ...prev,
            ...stateRow.config,
            supabaseUrl: activeCfg.supabaseUrl,
            supabaseAnonKey: activeCfg.supabaseAnonKey,
          }));
        }
        if (Array.isArray(stateRow.categories) && stateRow.categories.length > 0) {
          setCategories(stateRow.categories);
        }
        if (Array.isArray(stateRow.services) && stateRow.services.length > 0) {
          setServices(stateRow.services);
        }
      }

      // 2. Fetch all bookings across devices
      const { data: rows } = await sb
        .from('megas_bookings')
        .select('*')
        .order('created_at', { ascending: false });

      if (Array.isArray(rows)) {
        const mapped: BookingRecord[] = rows.map((r: any) => ({
          id: r.id,
          createdAt: r.created_at,
          customerName: r.customer_name,
          phone: r.phone,
          address: r.address,
          locationPin: r.location_pin,
          date: r.date,
          timeSlot: r.time_slot,
          items: r.items || [],
          subtotal: Number(r.subtotal),
          discount: Number(r.discount),
          totalAmount: Number(r.total_amount),
          couponApplied: r.coupon_applied || undefined,
          status: r.status as BookingStatus,
          calendarSynced: Boolean(r.calendar_synced),
        }));

        // Check if any brand-new Pending booking arrived
        if (triggerRingOnNew && knownBookingIdsRef.current.size > 0) {
          const hasBrandNewPending = mapped.some(
            (b) => b.status === 'Pending' && !knownBookingIdsRef.current.has(b.id)
          );
          if (hasBrandNewPending) {
            setRingAlertActive(true);
            playStudioRingChime();
          }
        }

        mapped.forEach((b) => knownBookingIdsRef.current.add(b.id));
        setBookings(mapped);
        localStorage.setItem('megas_books_v1', JSON.stringify(mapped));
      }
    },
    [playStudioRingChime]
  );

  useEffect(() => {
    const savedCfg = localStorage.getItem('megas_cfg_v1');
    const initialCfg: StoreConfig = savedCfg
      ? {
          ...DEFAULT_STORE_CONFIG,
          ...JSON.parse(savedCfg),
          supabaseUrl: DEFAULT_STORE_CONFIG.supabaseUrl,
          supabaseAnonKey: DEFAULT_STORE_CONFIG.supabaseAnonKey,
        }
      : DEFAULT_STORE_CONFIG;

    setConfig(initialCfg);

    const savedCats = localStorage.getItem('megas_cats_v1');
    const savedSrvs = localStorage.getItem('megas_srvs_v1');
    const savedBooks = localStorage.getItem('megas_books_v1');

    if (savedCats) setCategories(JSON.parse(savedCats));
    if (savedSrvs) setServices(JSON.parse(savedSrvs));
    if (savedBooks) {
      const parsed: BookingRecord[] = JSON.parse(savedBooks);
      setBookings(parsed);
      parsed.forEach((b) => knownBookingIdsRef.current.add(b.id));
    }

    syncFromSupabase(initialCfg, false);

    const interval = setInterval(() => {
      syncFromSupabase(initialCfg, true);
    }, 8000);

    const checkHash = () => setIsAdminRoute(window.location.hash === '#admin');
    checkHash();
    window.addEventListener('hashchange', checkHash);

    return () => {
      clearInterval(interval);
      window.removeEventListener('hashchange', checkHash);
    };
  }, [syncFromSupabase]);

  const persistConfig = (next: StoreConfig) => {
    setConfig(next);
    localStorage.setItem('megas_cfg_v1', JSON.stringify(next));
    saveStoreConfigToSupabase(next, categories, services);
  };

  const persistCategories = (next: ServiceCategory[]) => {
    setCategories(next);
    localStorage.setItem('megas_cats_v1', JSON.stringify(next));
    saveStoreConfigToSupabase(config, next, services);
  };

  const persistServices = (next: SalonService[]) => {
    setServices(next);
    localStorage.setItem('megas_srvs_v1', JSON.stringify(next));
    saveStoreConfigToSupabase(config, categories, next);
  };
  /* === END: REAL-TIME SUPABASE CLOUD FETCH & SYNC === */

  /* === START: CART & PRICING CALCULATIONS === */
  const getQty = (serviceId: string) => cart.find((c) => c.service.id === serviceId)?.qty || 0;

  const updateCartQty = (service: SalonService, delta: number) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.service.id === service.id);
      if (!existing && delta > 0) return [...prev, { service, qty: 1 }];
      return prev
        .map((c) => (c.service.id === service.id ? { ...c, qty: c.qty + delta } : c))
        .filter((c) => c.qty > 0);
    });
  };

  const subtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.service.price * item.qty, 0),
    [cart]
  );

  const discount = useMemo(() => {
    if (!appliedCoupon) return 0;
    return Math.min(
      Math.round((subtotal * config.discountPercent) / 100),
      config.maxDiscountAmount
    );
  }, [appliedCoupon, subtotal, config]);

  const totalPayable = Math.max(0, subtotal - discount);
  const totalCartItems = cart.reduce((sum, item) => sum + item.qty, 0);
  /* === END: CART & PRICING CALCULATIONS === */

  /* === START: 14-DAY DATE STRIP & REAL-TIME SLOT AVAILABILITY === */
  const upcomingDates = useMemo(() => {
    const arr: { iso: string; dayName: string; dateLabel: string }[] = [];
    for (let i = 0; i < 14; i++) {
      const d = new Date();
      d.setDate(d.getDate() + i);
      arr.push({
        iso: d.toISOString().split('T')[0],
        dayName: i === 0 ? 'Today' : d.toLocaleDateString('en-US', { weekday: 'short' }),
        dateLabel: d.toLocaleDateString('en-US', { day: 'numeric', month: 'short' }),
      });
    }
    return arr;
  }, []);

  const bookedSlotsForSelectedDate = useMemo(() => {
    const fromBookings = bookings
      .filter((b) => b.date === selectedDate && b.status !== 'Cancelled')
      .map((b) => b.timeSlot);
    const fromAdminBlock = config.manualBlockedSlots[selectedDate] || [];
    return new Set([...fromBookings, ...fromAdminBlock]);
  }, [bookings, selectedDate, config.manualBlockedSlots]);
  /* === END: 14-DAY DATE STRIP & REAL-TIME SLOT AVAILABILITY === */

  /* === START: SUBMIT BOOKING REQUEST (PENDING + AUTO GOOGLE CALENDAR) === */
  const handleConfirmBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0 || !customerName || !phone || !address) return;
    setSubmitting(true);

    const newBooking: BookingRecord = {
      id: `MM-${Math.floor(100000 + Math.random() * 900000)}`,
      createdAt: new Date().toISOString(),
      customerName,
      phone,
      address,
      locationPin,
      date: selectedDate,
      timeSlot: selectedSlot,
      items: cart.map((c) => ({
        id: c.service.id,
        title: c.service.title,
        qty: c.qty,
        price: c.service.price,
        duration: c.service.duration,
      })),
      subtotal,
      discount,
      totalAmount: totalPayable,
      couponApplied: appliedCoupon || undefined,
      status: 'Pending',
      calendarSynced: false,
    };

    const syncRes = await pushBookingToCloudAndCalendar(newBooking, config);
    newBooking.calendarSynced = syncRes.calendarSaved;
    knownBookingIdsRef.current.add(newBooking.id);

    const updatedBookings = [newBooking, ...bookings];
    setBookings(updatedBookings);
    localStorage.setItem('megas_books_v1', JSON.stringify(updatedBookings));

    setSubmitting(false);
    setBookingSuccessId(newBooking.id);
    setCart([]);
  };
  /* === END: SUBMIT BOOKING REQUEST === */

  /* === START: RENDER ADMIN DASHBOARD WHEN #admin IS ACTIVE === */
  if (isAdminRoute) {
    return (
      <AdminDashboard
        config={config}
        categories={categories}
        services={services}
        bookings={bookings}
        ringAlertActive={ringAlertActive}
        onDismissAlert={() => setRingAlertActive(false)}
        onUpdateConfig={persistConfig}
        onUpdateCategories={persistCategories}
        onUpdateServices={persistServices}
        onUpdateBookingStatus={async (id: string, status: BookingStatus) => {
          const next = bookings.map((b) => (b.id === id ? { ...b, status } : b));
          setBookings(next);
          localStorage.setItem('megas_books_v1', JSON.stringify(next));
          const sb = getSupabaseClient(config.supabaseUrl, config.supabaseAnonKey);
          if (sb) {
            await sb.from('megas_bookings').update({ status }).eq('id', id);
          }
        }}
        onCloseAdmin={() => {
          window.location.hash = '';
          setIsAdminRoute(false);
        }}
      />
    );
  }
  /* === END: RENDER ADMIN DASHBOARD === */

  const visibleServices = services.filter((s) => {
    if (!s.active) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return s.title.toLowerCase().includes(q) || s.description.toLowerCase().includes(q);
    }
    return s.categoryId === selectedCategoryId;
  });

  /* === START: RENDER CUSTOMER LUXURY STOREFRONT === */
  return (
    <div className="min-h-screen bg-ivory text-espresso pb-24 lg:pb-12">
      {/* Clean Distraction-Free Consumer Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-champagne">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-burgundy text-white font-luxury font-bold text-lg flex items-center justify-center shadow-sm">
              M
            </div>
            <div>
              <h1 className="text-xl font-bold leading-tight text-espresso">{config.brandName}</h1>
              <p className="text-[11px] font-medium text-burgundy tracking-wide">{config.tagline}</p>
            </div>
          </div>

          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search bridal makeup, facial, waxing..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-champagne bg-blush/60 text-xs focus:outline-none focus:border-burgundy"
            />
          </div>
        </div>
      </header>

      {/* Mobile-First Top Hero Offer Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-5">
        <div className="rounded-3xl bg-gradient-to-r from-burgundy via-[#8A223D] to-[#5E1629] text-white p-6 sm:p-8 shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-widest uppercase bg-white/15 px-3 py-1 rounded-full">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" /> {config.heroOfferTag}
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold">{config.heroOfferTitle}</h2>
            <p className="text-xs sm:text-sm text-rose-100 max-w-xl">{config.heroOfferSubtitle}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              setCouponInput(config.promoCode);
              setAppliedCoupon(config.promoCode);
            }}
            className="self-start sm:self-center px-5 py-3 rounded-2xl bg-white text-burgundy font-bold text-xs shadow hover:bg-rose-50 transition shrink-0"
          >
            {appliedCoupon === config.promoCode
              ? `✓ ${config.promoCode} Applied`
              : `Apply Offer (${config.promoCode})`}
          </button>
        </div>
      </section>

      {/* 3-Column Urban Company Style Layout */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: Sticky Category Selector */}
        <aside className="lg:col-span-3 lg:sticky lg:top-24 bg-white border border-champagne rounded-3xl p-4 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wider text-stone-400 mb-3">
            Select a service
          </p>
          <div className="flex lg:grid lg:grid-cols-2 gap-2.5 overflow-x-auto no-scrollbar pb-1">
            {categories.map((cat) => {
              const active = selectedCategoryId === cat.id && !searchQuery;
              return (
                <button
                  key={cat.id}
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategoryId(cat.id);
                  }}
                  className={`min-w-[96px] lg:min-w-0 p-2.5 rounded-2xl border text-center transition flex flex-col items-center gap-2 ${
                    active
                      ? 'bg-burgundy-light border-burgundy text-burgundy shadow-sm'
                      : 'bg-blush/40 border-transparent hover:border-champagne text-espresso'
                  }`}
                >
                  <img
                    src={cat.iconUrl}
                    alt={cat.name}
                    className="w-14 h-14 rounded-xl object-cover"
                  />
                  <span className="text-[11px] font-bold leading-tight">{cat.name}</span>
                </button>
              );
            })}
          </div>
        </aside>

        {/* CENTER COLUMN: Service Feed */}
        <section className="lg:col-span-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold text-espresso">
              {searchQuery
                ? `Search Results (${visibleServices.length})`
                : categories.find((c) => c.id === selectedCategoryId)?.name}
            </h3>
          </div>

          {visibleServices.map((srv) => {
            const qty = getQty(srv.id);
            return (
              <div
                key={srv.id}
                className="bg-white border border-champagne rounded-3xl overflow-hidden shadow-sm hover:shadow-md transition"
              >
                {srv.isBannerCard && (
                  <img src={srv.imageUrl} alt={srv.title} className="w-full h-52 object-cover" />
                )}

                <div className="p-5 flex justify-between gap-4">
                  <div className="space-y-2 flex-1">
                    {srv.badge && (
                      <span className="inline-block text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-gold-light text-amber-900">
                        {srv.badge}
                      </span>
                    )}
                    <h4 className="text-base font-bold text-espresso">{srv.title}</h4>
                    <div className="flex items-center gap-2 text-xs text-stone-600">
                      <span className="inline-flex items-center gap-1 font-bold text-espresso">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" /> {srv.rating}
                      </span>
                      <span>({srv.reviewsCount} reviews)</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <span className="font-bold text-espresso">₹{srv.price}</span>
                      <span className="text-xs text-stone-400 line-through">₹{srv.mrp}</span>
                      <span className="text-xs text-stone-500 flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {srv.duration}
                      </span>
                    </div>
                    <ul className="space-y-1 pt-1">
                      {srv.highlights.map((h, i) => (
                        <li key={i} className="text-xs text-stone-600 flex items-start gap-1.5">
                          <span className="text-burgundy font-bold">•</span> {h}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex flex-col items-center justify-between shrink-0">
                    {!srv.isBannerCard && (
                      <img
                        src={srv.imageUrl}
                        alt={srv.title}
                        className="w-24 h-24 rounded-2xl object-cover mb-2"
                      />
                    )}
                    {qty === 0 ? (
                      <button
                        onClick={() => updateCartQty(srv, 1)}
                        className="px-5 py-2 rounded-xl border-2 border-burgundy text-burgundy hover:bg-burgundy hover:text-white font-bold text-xs transition"
                      >
                        Add
                      </button>
                    ) : (
                      <div className="flex items-center gap-2.5 bg-burgundy text-white px-3 py-1.5 rounded-xl font-bold text-xs">
                        <button onClick={() => updateCartQty(srv, -1)}>
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span>{qty}</span>
                        <button onClick={() => updateCartQty(srv, 1)}>
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </section>

        {/* RIGHT COLUMN: Sticky Cart & Studio Promise */}
        <aside className="hidden lg:block lg:col-span-3 lg:sticky lg:top-24 space-y-4">
          <div className="bg-white border border-champagne rounded-3xl p-5 shadow-sm space-y-4">
            <h4 className="font-bold text-base flex items-center gap-2">
              <ShoppingBag className="w-4 h-4 text-burgundy" /> Your Booking Cart
            </h4>

            {cart.length === 0 ? (
              <p className="text-xs text-stone-500 py-6 text-center">
                Select any bridal or salon ritual to schedule your doorstep slot.
              </p>
            ) : (
              <>
                <div className="space-y-2.5 max-h-60 overflow-y-auto">
                  {cart.map((c) => (
                    <div key={c.service.id} className="flex justify-between items-center text-xs">
                      <span className="font-medium text-espresso pr-2">
                        {c.qty}x {c.service.title}
                      </span>
                      <span className="font-bold">₹{c.service.price * c.qty}</span>
                    </div>
                  ))}
                </div>
                <div className="border-t border-champagne pt-3 space-y-1 text-xs">
                  <div className="flex justify-between text-stone-500">
                    <span>Subtotal</span>
                    <span>₹{subtotal}</span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-emerald-700 font-semibold">
                      <span>Offer Discount</span>
                      <span>-₹{discount}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-sm font-bold text-espresso pt-1">
                    <span>Total Payable</span>
                    <span>₹{totalPayable}</span>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setBookingSuccessId(null);
                    setBookingModalOpen(true);
                  }}
                  className="w-full py-3 rounded-2xl bg-burgundy hover:bg-burgundy-dark text-white font-bold text-xs shadow transition"
                >
                  Proceed to Slot Booking →
                </button>
              </>
            )}
          </div>

          <div className="bg-white border border-champagne rounded-3xl p-5 space-y-2.5">
            <h5 className="font-bold text-sm flex items-center gap-1.5 text-espresso">
              <ShieldCheck className="w-4 h-4 text-burgundy" /> Studio Hygiene Promise
            </h5>
            {config.promisePoints.map((pt, i) => (
              <p key={i} className="text-xs text-stone-600 flex items-start gap-2">
                <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" /> {pt}
              </p>
            ))}
          </div>
        </aside>
      </main>

      {/* Mobile Sticky Bottom Cart Bar */}
      {totalCartItems > 0 && (
        <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-champagne px-4 py-3 shadow-2xl flex items-center justify-between">
          <div>
            <p className="text-[11px] text-stone-500">{totalCartItems} service(s) selected</p>
            <p className="text-base font-bold text-espresso">₹{totalPayable}</p>
          </div>
          <button
            onClick={() => {
              setBookingSuccessId(null);
              setBookingModalOpen(true);
            }}
            className="px-5 py-3 rounded-2xl bg-burgundy text-white font-bold text-xs shadow"
          >
            Select Date & Slot →
          </button>
        </div>
      )}

      {/* === START: DOORSTEP SLOT & GPS BOOKING MODAL === */}
      {bookingModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
          <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl border border-champagne overflow-hidden my-auto">
            <div className="px-6 py-4 border-b border-champagne flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-espresso">Book Your Doorstep Appointment</h3>
                <p className="text-[11px] text-emerald-700 font-medium">
                  ● Real-Time Calendar Availability & Exact Doorstep Pin
                </p>
              </div>
              <button
                onClick={() => setBookingModalOpen(false)}
                className="p-2 rounded-full hover:bg-blush"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {bookingSuccessId ? (
              <div className="p-8 text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-9 h-9" />
                </div>
                <h4 className="text-2xl font-bold text-espresso">Your Booking Request Has Been Sent!</h4>
                <p className="text-xs text-stone-600 max-w-md mx-auto leading-relaxed">
                  Reference ID <strong>#{bookingSuccessId}</strong> for <strong>{selectedDate}</strong> at{' '}
                  <strong>{selectedSlot}</strong> has been received by {config.brandName}. Our bridal
                  & salon team will review and confirm your doorstep slot shortly.
                </p>
                <button
                  onClick={() => setBookingModalOpen(false)}
                  className="px-6 py-3 rounded-2xl bg-burgundy text-white text-xs font-bold"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleConfirmBooking} className="p-6 space-y-5 max-h-[82vh] overflow-y-auto">
                {/* Date Picker */}
                <div>
                  <label className="text-xs font-bold block mb-2 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-burgundy" /> 1. Select Preferred Date
                  </label>
                  <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
                    {upcomingDates.map((d) => (
                      <button
                        type="button"
                        key={d.iso}
                        onClick={() => setSelectedDate(d.iso)}
                        className={`min-w-[74px] py-2.5 px-3 rounded-2xl border text-center transition ${
                          selectedDate === d.iso
                            ? 'bg-burgundy text-white border-burgundy font-bold'
                            : 'bg-blush/50 border-champagne text-espresso'
                        }`}
                      >
                        <div className="text-[10px] opacity-80">{d.dayName}</div>
                        <div className="text-xs font-bold">{d.dateLabel}</div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Time Slot Picker */}
                <div>
                  <label className="text-xs font-bold block mb-2">2. Select Available Time Slot</label>
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                    {DAILY_TIME_SLOTS.map((slot) => {
                      const isBusy = bookedSlotsForSelectedDate.has(slot);
                      const isChosen = selectedSlot === slot && !isBusy;
                      return (
                        <button
                          type="button"
                          key={slot}
                          disabled={isBusy}
                          onClick={() => setSelectedSlot(slot)}
                          className={`py-2.5 px-2 rounded-xl border text-center transition ${
                            isBusy
                              ? 'bg-stone-100 border-stone-200 text-stone-400 cursor-not-allowed'
                              : isChosen
                              ? 'bg-burgundy text-white border-burgundy font-bold'
                              : 'bg-white border-champagne hover:border-burgundy text-espresso'
                          }`}
                        >
                          <div className="text-xs font-bold">{slot}</div>
                          <div className="text-[10px]">{isBusy ? 'Booked' : 'Available'}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Client Details */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-bold block mb-1">Full Name *</label>
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Your full name"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-champagne text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold block mb-1">WhatsApp Mobile Number *</label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="10-digit mobile number"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-champagne text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold block mb-1">
                    Complete Home / Bridal Venue Address *
                  </label>
                  <textarea
                    required
                    rows={2}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Door No, Villa/Apartment, Street, Area, Landmark"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-champagne text-xs"
                  />
                </div>

                {/* Exact Doorstep Location Pinning Map */}
                <LocationPinMap value={locationPin} onChange={setLocationPin} />

                {/* Clean Promo Input */}
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                    placeholder="Enter promo code"
                    className="flex-1 px-3.5 py-2.5 rounded-xl border border-champagne text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (couponInput.trim() === config.promoCode) {
                        setAppliedCoupon(config.promoCode);
                      }
                    }}
                    className="px-4 py-2.5 rounded-xl bg-espresso text-white text-xs font-bold"
                  >
                    Apply
                  </button>
                </div>

                <div className="border-t border-champagne pt-3 flex items-center justify-between font-bold text-sm">
                  <span>Total Payable ({totalCartItems} services)</span>
                  <span>₹{totalPayable}</span>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3.5 rounded-2xl bg-burgundy hover:bg-burgundy-dark text-white font-bold text-xs shadow-lg transition"
                >
                  {submitting
                    ? 'Sending Booking Request...'
                    : `Submit Booking Request (${selectedDate} • ${selectedSlot})`}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
      {/* === END: DOORSTEP SLOT & GPS BOOKING MODAL === */}
    </div>
  );
  /* === END: RENDER CUSTOMER LUXURY STOREFRONT === */
}
