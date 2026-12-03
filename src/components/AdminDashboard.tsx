/* ============================================================================
   FILE: src/components/AdminDashboard.tsx
   PROJECT: Mega's Makeover — Luxury Salon and Bridal at Home
   VERSION: v1.0.0
   ============================================================================ */

'use client';

import React, { useState } from 'react';
import {
  BellRing,
  Calendar,
  CheckCircle2,
  Copy,
  Database,
  ExternalLink,
  Lock,
  LogOut,
  MapPin,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  BookingRecord,
  BookingStatus,
  SalonService,
  ServiceCategory,
  StoreConfig,
} from '@/types/salon';
import { DAILY_TIME_SLOTS } from '@/lib/defaultData';
import { GOOGLE_CALENDAR_APPS_SCRIPT, SUPABASE_SQL_SCHEMA } from '@/lib/supabase';

/* === START: ADMIN PROPS === */
interface AdminDashboardProps {
  config: StoreConfig;
  categories: ServiceCategory[];
  services: SalonService[];
  bookings: BookingRecord[];
  ringAlertActive: boolean;
  onDismissAlert: () => void;
  onUpdateConfig: (next: StoreConfig) => void;
  onUpdateCategories: (next: ServiceCategory[]) => void;
  onUpdateServices: (next: SalonService[]) => void;
  onUpdateBookingStatus: (bookingId: string, status: BookingStatus) => void;
  onCloseAdmin: () => void;
}
/* === END: ADMIN PROPS === */

export default function AdminDashboard({
  config,
  categories,
  services,
  bookings,
  ringAlertActive,
  onDismissAlert,
  onUpdateConfig,
  onUpdateCategories,
  onUpdateServices,
  onUpdateBookingStatus,
  onCloseAdmin,
}: AdminDashboardProps) {
  const [authenticated, setAuthenticated] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [activeTab, setActiveTab] = useState<'bookings' | 'calendar' | 'services' | 'offers' | 'cloud'>('bookings');
  const [statusFilter, setStatusFilter] = useState<'All' | BookingStatus>('All');
  const [selectedSlotDate, setSelectedSlotDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [copiedMsg, setCopiedMsg] = useState('');

  // New Service Form State
  const [newSrvTitle, setNewSrvTitle] = useState('');
  const [newSrvCat, setNewSrvCat] = useState(categories[0]?.id || 'cat-bridal');
  const [newSrvPrice, setNewSrvPrice] = useState('');
  const [newSrvMrp, setNewSrvMrp] = useState('');
  const [newSrvDuration, setNewSrvDuration] = useState('60 mins');
  const [newSrvImage, setNewSrvImage] = useState('');

  /* === START: ADMIN LOGIN GATE (NO PASSWORD HINTS SHOWN) === */
  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordInput === config.adminPasswordHash) {
      setAuthenticated(true);
      setAuthError('');
    } else {
      setAuthError('Invalid studio access credentials.');
    }
  };

  if (!authenticated) {
    return (
      <div className="min-h-screen bg-ivory flex items-center justify-center p-4">
        <form
          onSubmit={handleUnlock}
          className="w-full max-w-md bg-white border border-champagne rounded-3xl p-8 shadow-xl space-y-5"
        >
          <div className="w-12 h-12 rounded-2xl bg-burgundy-light text-burgundy flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6" />
          </div>
          <div className="text-center space-y-1">
            <h1 className="text-2xl font-bold text-espresso">{config.brandName}</h1>
            <p className="text-xs text-stone-500 uppercase tracking-widest">Studio Control Center</p>
          </div>
          <div>
            <input
              type="password"
              required
              value={passwordInput}
              onChange={(e) => setPasswordInput(e.target.value)}
              placeholder="Enter studio password"
              className="w-full px-4 py-3 rounded-xl border border-champagne bg-blush/50 text-sm focus:outline-none focus:border-burgundy"
            />
            {authError && <p className="text-xs text-red-600 mt-2">{authError}</p>}
          </div>
          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-burgundy hover:bg-burgundy-dark text-white font-semibold text-sm transition"
          >
            Unlock Dashboard
          </button>
          <button
            type="button"
            onClick={onCloseAdmin}
            className="w-full py-2 text-xs text-stone-500 hover:text-espresso"
          >
            Return to Storefront
          </button>
        </form>
      </div>
    );
  }
  /* === END: ADMIN LOGIN GATE === */

  /* === START: ADMIN HELPER ACTIONS === */
  const copyText = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedMsg(label);
    setTimeout(() => setCopiedMsg(''), 2500);
  };

  const toggleManualBlockSlot = (slot: string) => {
    const existing = config.manualBlockedSlots[selectedSlotDate] || [];
    const updated = existing.includes(slot)
      ? existing.filter((s) => s !== slot)
      : [...existing, slot];
    onUpdateConfig({
      ...config,
      manualBlockedSlots: {
        ...config.manualBlockedSlots,
        [selectedSlotDate]: updated,
      },
    });
  };

  const handleAddService = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSrvTitle || !newSrvPrice) return;
    const item: SalonService = {
      id: `srv-${Date.now()}`,
      categoryId: newSrvCat,
      title: newSrvTitle,
      badge: 'NEW',
      rating: 4.95,
      reviewsCount: '120',
      price: Number(newSrvPrice),
      mrp: Number(newSrvMrp) || Math.round(Number(newSrvPrice) * 1.25),
      duration: newSrvDuration,
      highlights: ['Luxury doorstep service by senior specialist', 'Branded hygienic single-use kit'],
      description: 'Premium doorstep beauty & bridal ritual.',
      imageUrl:
        newSrvImage ||
        'https://images.unsplash.com/photo-1512290923902-8a9f81dc236c?w=600&q=80',
      active: true,
    };
    onUpdateServices([item, ...services]);
    setNewSrvTitle('');
    setNewSrvPrice('');
    setNewSrvMrp('');
    setNewSrvImage('');
  };

  const filteredBookings =
    statusFilter === 'All' ? bookings : bookings.filter((b) => b.status === statusFilter);
  const pendingCount = bookings.filter((b) => b.status === 'Pending').length;
  /* === END: ADMIN HELPER ACTIONS === */

  /* === START: RENDER FULL-PAGE STUDIO DASHBOARD === */
  return (
    <div className="min-h-screen bg-ivory text-espresso pb-16">
      {/* Top Studio Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-champagne px-4 sm:px-8 py-4">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-espresso">{config.brandName} — Admin</h1>
            <p className="text-xs text-stone-500">Bookings, Exact Doorstep Pins, Google Calendar & Catalog</p>
          </div>
          <div className="flex items-center gap-3">
            {copiedMsg && (
              <span className="text-xs bg-emerald-50 text-emerald-700 border border-emerald-200 px-3 py-1 rounded-full">
                {copiedMsg}
              </span>
            )}
            <button
              onClick={onCloseAdmin}
              className="px-4 py-2 rounded-xl border border-champagne hover:bg-blush text-xs font-semibold flex items-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" /> View Live Site
            </button>
          </div>
        </div>
      </header>

      {/* High-Priority Ring Alert Banner */}
      {ringAlertActive && (
        <div className="bg-burgundy text-white px-4 py-3.5 shadow-lg">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <BellRing className="w-5 h-5 animate-bounce" />
              <span className="text-sm font-bold">
                New Doorstep Booking Request Received! Review & Confirm Slot Immediately.
              </span>
            </div>
            <button
              onClick={onDismissAlert}
              className="px-4 py-1.5 rounded-lg bg-white text-burgundy text-xs font-bold"
            >
              Acknowledge Alert
            </button>
          </div>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="max-w-7xl mx-auto px-4 sm:px-8 pt-6">
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2 border-b border-champagne">
          {[
            { id: 'bookings', label: `Bookings (${pendingCount} Pending)` },
            { id: 'calendar', label: 'Google Calendar & Slots' },
            { id: 'services', label: `Services & Prices (${services.length})` },
            { id: 'offers', label: 'Hero Banner & Brand' },
            { id: 'cloud', label: 'Supabase Cloud Sync' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition ${
                activeTab === tab.id
                  ? 'bg-burgundy text-white shadow-sm'
                  : 'bg-white border border-champagne text-stone-600 hover:bg-blush'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* === TAB 1: LIVE BOOKINGS & EXACT GPS PINS === */}
        {activeTab === 'bookings' && (
          <div className="mt-6 space-y-5">
            <div className="flex flex-wrap gap-2">
              {(['All', 'Pending', 'Confirmed', 'Completed', 'Cancelled'] as const).map((st) => (
                <button
                  key={st}
                  onClick={() => setStatusFilter(st)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border ${
                    statusFilter === st
                      ? 'bg-espresso text-white border-espresso'
                      : 'bg-white text-stone-600 border-champagne'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>

            {filteredBookings.length === 0 ? (
              <div className="bg-white border border-champagne rounded-2xl p-10 text-center text-sm text-stone-500">
                No bookings in this filter yet.
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {filteredBookings.map((b) => (
                  <div
                    key={b.id}
                    className={`bg-white rounded-2xl border p-5 space-y-3 shadow-sm ${
                      b.status === 'Pending' ? 'border-amber-400 ring-2 ring-amber-100' : 'border-champagne'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[11px] font-mono text-stone-400">#{b.id}</span>
                        <h3 className="text-base font-bold text-espresso">{b.customerName}</h3>
                        <p className="text-xs text-stone-600 font-medium">{b.phone}</p>
                      </div>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-bold ${
                          b.status === 'Pending'
                            ? 'bg-amber-100 text-amber-800'
                            : b.status === 'Confirmed'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-stone-100 text-stone-700'
                        }`}
                      >
                        {b.status}
                      </span>
                    </div>

                    <div className="bg-blush rounded-xl p-3 text-xs space-y-1.5">
                      <p className="font-bold text-burgundy">
                        📅 {b.date} • ⏰ {b.timeSlot}
                      </p>
                      <p className="text-stone-700">🏠 {b.address}</p>
                      <div className="pt-1 flex flex-wrap items-center gap-2">
                        <a
                          href={b.locationPin.googleMapsUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-burgundy text-white font-semibold hover:bg-burgundy-dark"
                        >
                          <MapPin className="w-3.5 h-3.5" /> Open Exact Doorstep Pin
                          <ExternalLink className="w-3 h-3" />
                        </a>
                        <span className="text-[11px] text-stone-500">
                          ({b.locationPin.lat}, {b.locationPin.lng})
                        </span>
                      </div>
                    </div>

                    <div className="text-xs text-stone-600 space-y-1">
                      {b.items.map((it) => (
                        <div key={it.id} className="flex justify-between">
                          <span>
                            {it.qty}x {it.title} ({it.duration})
                          </span>
                          <span className="font-semibold">₹{it.price * it.qty}</span>
                        </div>
                      ))}
                      <div className="border-t border-champagne pt-1.5 flex justify-between font-bold text-espresso text-sm">
                        <span>Total Payable</span>
                        <span>₹{b.totalAmount}</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2 pt-2">
                      {b.status === 'Pending' && (
                        <button
                          onClick={() => onUpdateBookingStatus(b.id, 'Confirmed')}
                          className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" /> Confirm Booking
                        </button>
                      )}
                      {b.status === 'Confirmed' && (
                        <button
                          onClick={() => onUpdateBookingStatus(b.id, 'Completed')}
                          className="px-4 py-2 rounded-xl bg-espresso text-white text-xs font-bold"
                        >
                          Mark Completed
                        </button>
                      )}
                      {b.status !== 'Cancelled' && (
                        <button
                          onClick={() => onUpdateBookingStatus(b.id, 'Cancelled')}
                          className="px-3 py-2 rounded-xl border border-red-200 text-red-600 text-xs font-semibold hover:bg-red-50"
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* === TAB 2: GOOGLE CALENDAR AUTO-SYNC & SLOT MANAGER === */}
        {activeTab === 'calendar' && (
          <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white border border-champagne rounded-2xl p-6 space-y-4">
              <h2 className="text-lg font-bold flex items-center gap-2">
                <Calendar className="w-5 h-5 text-burgundy" /> Automatic Google Calendar Sync
              </h2>
              <p className="text-xs text-stone-600 leading-relaxed">
                Connect your Google Apps Script Web App URL so every new customer booking is saved
                automatically to your Google Calendar with phone popup alerts.
              </p>

              <div className="space-y-3">
                <div>
                  <label className="text-xs font-bold block mb-1">Google Apps Script Web App URL</label>
                  <input
                    type="url"
                    value={config.appsScriptWebhookUrl}
                    onChange={(e) =>
                      onUpdateConfig({ ...config, appsScriptWebhookUrl: e.target.value })
                    }
                    placeholder="https://script.google.com/macros/s/.../exec"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-champagne text-xs"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold block mb-1">Google Calendar ID (Optional Free/Busy)</label>
                  <input
                    type="text"
                    value={config.googleCalendarId}
                    onChange={(e) => onUpdateConfig({ ...config, googleCalendarId: e.target.value })}
                    placeholder="yourstudio@gmail.com"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-champagne text-xs"
                  />
                </div>
              </div>

              <div className="bg-blush rounded-xl p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-espresso">1-Click Calendar Bridge Script</span>
                  <button
                    type="button"
                    onClick={() => copyText(GOOGLE_CALENDAR_APPS_SCRIPT, 'Apps Script Copied!')}
                    className="px-3 py-1 rounded-lg bg-burgundy text-white text-xs font-semibold flex items-center gap-1"
                  >
                    <Copy className="w-3 h-3" /> Copy Script
                  </button>
                </div>
                <p className="text-[11px] text-stone-600">
                  Open <strong>script.new</strong> → Paste script → Deploy as Web App (Execute as: Me,
                  Access: Anyone) → Paste URL above.
                </p>
              </div>
            </div>

            <div className="bg-white border border-champagne rounded-2xl p-6 space-y-4">
              <h2 className="text-lg font-bold">Manual Date & Slot Blocker</h2>
              <div>
                <label className="text-xs font-bold block mb-1">Select Date to Manage Slots</label>
                <input
                  type="date"
                  value={selectedSlotDate}
                  onChange={(e) => setSelectedSlotDate(e.target.value)}
                  className="px-3.5 py-2 rounded-xl border border-champagne text-xs font-semibold"
                />
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {DAILY_TIME_SLOTS.map((slot) => {
                  const isBlocked = (config.manualBlockedSlots[selectedSlotDate] || []).includes(slot);
                  return (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => toggleManualBlockSlot(slot)}
                      className={`p-3 rounded-xl border text-xs font-bold transition ${
                        isBlocked
                          ? 'bg-red-50 border-red-300 text-red-700'
                          : 'bg-emerald-50 border-emerald-200 text-emerald-800'
                      }`}
                    >
                      <div>{slot}</div>
                      <div className="text-[10px] font-normal mt-0.5">
                        {isBlocked ? 'Blocked (Busy)' : 'Available'}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* === TAB 3: SERVICES & PRICING === */}
        {activeTab === 'services' && (
          <div className="mt-6 space-y-6">
            <form
              onSubmit={handleAddService}
              className="bg-white border border-champagne rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end"
            >
              <div>
                <label className="text-[11px] font-bold block mb-1">Category</label>
                <select
                  value={newSrvCat}
                  onChange={(e) => setNewSrvCat(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-champagne text-xs"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="lg:col-span-2">
                <label className="text-[11px] font-bold block mb-1">Service Name</label>
                <input
                  type="text"
                  required
                  value={newSrvTitle}
                  onChange={(e) => setNewSrvTitle(e.target.value)}
                  placeholder="e.g. Korean Glass Bridal Facial"
                  className="w-full px-3 py-2 rounded-xl border border-champagne text-xs"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold block mb-1">Offer Price (₹)</label>
                <input
                  type="number"
                  required
                  value={newSrvPrice}
                  onChange={(e) => setNewSrvPrice(e.target.value)}
                  placeholder="1799"
                  className="w-full px-3 py-2 rounded-xl border border-champagne text-xs"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold block mb-1">Duration</label>
                <input
                  type="text"
                  value={newSrvDuration}
                  onChange={(e) => setNewSrvDuration(e.target.value)}
                  placeholder="60 mins"
                  className="w-full px-3 py-2 rounded-xl border border-champagne text-xs"
                />
              </div>
              <button
                type="submit"
                className="py-2 px-4 rounded-xl bg-burgundy text-white text-xs font-bold flex items-center justify-center gap-1"
              >
                <Plus className="w-4 h-4" /> Add Service
              </button>
            </form>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {services.map((srv) => (
                <div
                  key={srv.id}
                  className="bg-white border border-champagne rounded-2xl p-4 flex items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <h4 className="font-bold text-sm text-espresso">{srv.title}</h4>
                    <p className="text-xs text-stone-500">
                      ₹{srv.price} <span className="line-through">₹{srv.mrp}</span> • {srv.duration}
                    </p>
                  </div>
                  <button
                    onClick={() => onUpdateServices(services.filter((s) => s.id !== srv.id))}
                    className="p-2 rounded-xl text-red-600 hover:bg-red-50"
                    title="Delete Service"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* === TAB 4: HERO BANNER & BRAND SETTINGS === */}
        {activeTab === 'offers' && (
          <div className="mt-6 bg-white border border-champagne rounded-2xl p-6 max-w-2xl space-y-4">
            <h2 className="text-lg font-bold flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-burgundy" /> Top Hero Offer Banner & Studio Settings
            </h2>
            <div>
              <label className="text-xs font-bold block mb-1">Brand Name</label>
              <input
                type="text"
                value={config.brandName}
                onChange={(e) => onUpdateConfig({ ...config, brandName: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-champagne text-xs"
              />
            </div>
            <div>
              <label className="text-xs font-bold block mb-1">Hero Banner Headline</label>
              <input
                type="text"
                value={config.heroOfferTitle}
                onChange={(e) => onUpdateConfig({ ...config, heroOfferTitle: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-champagne text-xs"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold block mb-1">Active Promo Code</label>
                <input
                  type="text"
                  value={config.promoCode}
                  onChange={(e) =>
                    onUpdateConfig({ ...config, promoCode: e.target.value.toUpperCase() })
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-champagne text-xs"
                />
              </div>
              <div>
                <label className="text-xs font-bold block mb-1">Discount %</label>
                <input
                  type="number"
                  value={config.discountPercent}
                  onChange={(e) =>
                    onUpdateConfig({ ...config, discountPercent: Number(e.target.value) })
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-champagne text-xs"
                />
              </div>
            </div>
            <div>
              <label className="text-xs font-bold block mb-1">Update Studio Admin Password</label>
              <input
                type="password"
                value={config.adminPasswordHash}
                onChange={(e) => onUpdateConfig({ ...config, adminPasswordHash: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-champagne text-xs"
              />
            </div>
          </div>
        )}

        {/* === TAB 5: SUPABASE CLOUD SYNC === */}
        {activeTab === 'cloud' && (
          <div className="mt-6 bg-white border border-champagne rounded-2xl p-6 max-w-2xl space-y-4">
            <h2 className="text-lg font-bold flex items-center gap-2">
              <Database className="w-5 h-5 text-burgundy" /> Supabase Database Connection
            </h2>
            <div>
              <label className="text-xs font-bold block mb-1">Supabase Project URL</label>
              <input
                type="url"
                value={config.supabaseUrl}
                onChange={(e) => onUpdateConfig({ ...config, supabaseUrl: e.target.value })}
                placeholder="https://xyzcompany.supabase.co"
                className="w-full px-3.5 py-2 rounded-xl border border-champagne text-xs"
              />
            </div>
            <div>
              <label className="text-xs font-bold block mb-1">Supabase Anon Public Key</label>
              <input
                type="password"
                value={config.supabaseAnonKey}
                onChange={(e) => onUpdateConfig({ ...config, supabaseAnonKey: e.target.value })}
                placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                className="w-full px-3.5 py-2 rounded-xl border border-champagne text-xs"
              />
            </div>
            <button
              type="button"
              onClick={() => copyText(SUPABASE_SQL_SCHEMA, 'Supabase SQL Schema Copied!')}
              className="px-4 py-2 rounded-xl bg-espresso text-white text-xs font-bold flex items-center gap-1.5"
            >
              <Copy className="w-3.5 h-3.5" /> Copy Supabase SQL Schema
            </button>
          </div>
        )}
      </div>
    </div>
  );
  /* === END: RENDER FULL-PAGE STUDIO DASHBOARD === */
}