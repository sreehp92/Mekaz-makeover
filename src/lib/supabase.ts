import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { BookingRecord, SalonService, ServiceCategory, StoreConfig } from '@/types/salon';

export function getSupabaseClient(url?: string, anonKey?: string): SupabaseClient | null {
  const finalUrl = url || process.env.NEXT_PUBLIC_SUPABASE_URL || '';
  const finalKey = anonKey || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
  if (!finalUrl || !finalKey || !finalUrl.startsWith('http')) return null;
  return createClient(finalUrl, finalKey);
}

export const SUPABASE_SQL_SCHEMA = `-- Run this in your Supabase SQL Editor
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
`;

export const GOOGLE_CALENDAR_APPS_SCRIPT = `// Paste in script.new -> Deploy as Web App (Execute as: Me, Access: Anyone)
function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents);
    var cal = CalendarApp.getDefaultCalendar();
    var startTime = new Date(data.startIso);
    var endTime = new Date(startTime.getTime() + (data.durationMins || 90) * 60000);
    
    var title = "💄 " + data.customerName + " - " + data.servicesSummary;
    var description = 
      "Client: " + data.customerName + "\\n" +
      "Phone: " + data.phone + "\\n" +
      "Address: " + data.address + "\\n" +
      "Exact GPS Pin: " + data.googleMapsUrl + "\\n" +
      "Services: " + data.servicesSummary + "\\n" +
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
}`;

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
          servicesSummary: booking.items.map((i) => `${i.qty}x ${i.title}`).join(', '),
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
  return `${dateStr}T${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:00`;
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
