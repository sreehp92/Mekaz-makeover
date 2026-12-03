/* ============================================================================
   FILE: src/components/LocationPinMap.tsx
   PROJECT: Mega's Makeover — Luxury Salon and Bridal at Home
   VERSION: v1.0.0
   ============================================================================ */

'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Crosshair, MapPin, Search, CheckCircle2 } from 'lucide-react';
import { ExactLocationPin } from '@/types/salon';

/* === START: COMPONENT PROPS === */
interface LocationPinMapProps {
  value: ExactLocationPin;
  onChange: (pin: ExactLocationPin) => void;
}
/* === END: COMPONENT PROPS === */

export default function LocationPinMap({ value, onChange }: LocationPinMapProps) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<any>(null);
  const markerRef = useRef<any>(null);

  const [locating, setLocating] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusText, setStatusText] = useState('Tap GPS button or drag pin onto your doorstep');

  /* === START: COORDINATE & GOOGLE MAPS LINK UPDATER === */
  const updateCoordinates = (lat: number, lng: number, accuracy?: number, resolvedAddr?: string) => {
    const fixedLat = Number(lat.toFixed(6));
    const fixedLng = Number(lng.toFixed(6));
    const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${fixedLat},${fixedLng}`;

    onChange({
      lat: fixedLat,
      lng: fixedLng,
      accuracyMeters: accuracy,
      resolvedAddress: resolvedAddr || value.resolvedAddress,
      googleMapsUrl,
    });

    setStatusText(
      accuracy
        ? `Exact GPS Locked (±${Math.round(accuracy)}m): ${fixedLat}, ${fixedLng}`
        : `Pinned Location: ${fixedLat}, ${fixedLng}`
    );
  };
  /* === END: COORDINATE & GOOGLE MAPS LINK UPDATER === */

  /* === START: INITIALIZE ESRI WORLD STREET MAP === */
  useEffect(() => {
    let mounted = true;
    (async () => {
      if (!mapContainerRef.current || mapInstanceRef.current) return;
      const L = (await import('leaflet')).default;
      if (!mounted || !mapContainerRef.current) return;

      const map = L.map(mapContainerRef.current, {
        center: [value.lat, value.lng],
        zoom: 16,
        zoomControl: true,
      });

      L.tileLayer(
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',
        { attribution: 'Tiles © Esri', maxZoom: 19 }
      ).addTo(map);

      const pinIcon = L.divIcon({
        className: 'megas-doorstep-pin',
        html: `<div style="width:28px;height:28px;background:#9D2B48;border:3px solid #fff;border-radius:50%;box-shadow:0 4px 12px rgba(0,0,0,0.4);"></div>`,
        iconSize: [28, 28],
        iconAnchor: [14, 14],
      });

      const marker = L.marker([value.lat, value.lng], {
        draggable: true,
        icon: pinIcon,
      }).addTo(map);

      marker.on('dragend', () => {
        const pos = marker.getLatLng();
        updateCoordinates(pos.lat, pos.lng);
      });

      map.on('click', (e: any) => {
        marker.setLatLng(e.latlng);
        updateCoordinates(e.latlng.lat, e.latlng.lng);
      });

      mapInstanceRef.current = map;
      markerRef.current = marker;

      setTimeout(() => map.invalidateSize(), 250);
    })();

    return () => {
      mounted = false;
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);
  /* === END: INITIALIZE ESRI WORLD STREET MAP === */

  /* === START: HIGH-ACCURACY DEVICE GPS HANDLER === */
  const handleDetectGps = () => {
    if (!navigator.geolocation) {
      setStatusText('GPS not supported on this browser. Please tap on the map.');
      return;
    }
    setLocating(true);
    setStatusText('Detecting exact doorstep GPS...');

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude, accuracy } = pos.coords;
        if (mapInstanceRef.current && markerRef.current) {
          mapInstanceRef.current.setView([latitude, longitude], 18);
          markerRef.current.setLatLng([latitude, longitude]);
        }
        updateCoordinates(latitude, longitude, accuracy);
        setLocating(false);
      },
      () => {
        setLocating(false);
        setStatusText('Location permission denied. Tap directly on your street on the map.');
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    );
  };
  /* === END: HIGH-ACCURACY DEVICE GPS HANDLER === */

  /* === START: STREET SEARCH OR GOOGLE MAPS LINK PARSER === */
  const handleSearchOrLink = async () => {
    const q = searchQuery.trim();
    if (!q) return;

    const coordMatch = q.match(/(-?\d+\.\d+)\s*,\s*(-?\d+\.\d+)/);
    if (coordMatch) {
      const lat = parseFloat(coordMatch[1]);
      const lng = parseFloat(coordMatch[2]);
      if (mapInstanceRef.current && markerRef.current) {
        mapInstanceRef.current.setView([lat, lng], 18);
        markerRef.current.setLatLng([lat, lng]);
      }
      updateCoordinates(lat, lng);
      return;
    }

    try {
      setStatusText('Searching area...');
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(q)}&limit=1`
      );
      const data = await res.json();
      if (data && data[0]) {
        const lat = parseFloat(data[0].lat);
        const lng = parseFloat(data[0].lon);
        if (mapInstanceRef.current && markerRef.current) {
          mapInstanceRef.current.setView([lat, lng], 17);
          markerRef.current.setLatLng([lat, lng]);
        }
        updateCoordinates(lat, lng, undefined, data[0].display_name);
      } else {
        setStatusText('Area not found. Drag the red pin directly onto your location.');
      }
    } catch {
      setStatusText('Search unavailable. Drag the red pin directly onto your location.');
    }
  };
  /* === END: STREET SEARCH OR GOOGLE MAPS LINK PARSER === */

  /* === START: RENDER MAP WIDGET === */
  return (
    <div className="rounded-2xl border border-champagne bg-blush/70 p-3.5 space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-bold text-espresso flex items-center gap-1.5">
          <MapPin className="w-4 h-4 text-burgundy" />
          Pin Your Exact Doorstep Location
        </span>
        <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full flex items-center gap-1">
          <CheckCircle2 className="w-3 h-3" /> Exact Pin Ready
        </span>
      </div>

      <div className="flex flex-col sm:flex-row gap-2">
        <button
          type="button"
          onClick={handleDetectGps}
          disabled={locating}
          className="px-3 py-2 rounded-xl bg-burgundy hover:bg-burgundy-dark text-white text-xs font-semibold flex items-center justify-center gap-1.5 shadow-sm transition shrink-0"
        >
          <Crosshair className={`w-3.5 h-3.5 ${locating ? 'animate-spin' : ''}`} />
          {locating ? 'Locating...' : 'Use My Exact GPS'}
        </button>

        <div className="flex flex-1 gap-1.5">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleSearchOrLink())}
            placeholder="Search street/area or paste Google Maps link..."
            className="w-full px-3 py-1.5 rounded-xl border border-champagne bg-white text-xs focus:outline-none focus:border-burgundy"
          />
          <button
            type="button"
            onClick={handleSearchOrLink}
            className="px-3 py-1.5 rounded-xl bg-espresso text-white text-xs font-semibold hover:opacity-90 flex items-center gap-1"
          >
            <Search className="w-3.5 h-3.5" /> Find
          </button>
        </div>
      </div>

      <div ref={mapContainerRef} className="w-full h-44 rounded-xl border border-champagne overflow-hidden" />

      <p className="text-[11px] text-stone-600 flex items-center justify-between">
        <span>{statusText}</span>
        <span className="text-stone-400">Drag pin to adjust</span>
      </p>
    </div>
  );
  /* === END: RENDER MAP WIDGET === */
}