'use client';

import React, { useEffect, useRef, useState } from 'react';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { Crosshair, Loader2, MapPin, Search } from 'lucide-react';
import {
  MAP_STYLE_URL,
  LatLng,
  ResolvedPlace,
  getCurrentPosition,
  isValidCoord,
  reverseGeocode,
  searchPlaces,
} from '@/lib/geo';

interface Props {
  /** The primary pin (listing pickup point / user's saved location). */
  value?: LatLng | null;
  /** When true the pin can be dragged / map clicked / GPS + search are shown. */
  editable?: boolean;
  onChange?: (place: ResolvedPlace) => void;
  /** Optional second pin, e.g. the viewer's own position. */
  secondary?: LatLng | null;
  secondaryLabel?: string;
  height?: number;
}

const DEFAULT_CENTER: LatLng = { lat: 28.6139, lng: 77.209 };

export default function LocationMap({
  value,
  editable = false,
  onChange,
  secondary,
  secondaryLabel = 'You',
  height = 288,
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markerRef = useRef<maplibregl.Marker | null>(null);
  const secondaryRef = useRef<maplibregl.Marker | null>(null);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<ResolvedPlace[]>([]);

  const pick = async (point: LatLng, known?: ResolvedPlace) => {
    setError('');
    setBusy(true);
    try {
      let place = known;
      if (!place || !place.city) {
        try {
          place = await reverseGeocode(point);
        } catch {
          place = { ...point, address: '', city: '', state: '', pincode: '', label: '' };
        }
      }
      onChangeRef.current?.({ ...place, lat: point.lat, lng: point.lng });
    } finally {
      setBusy(false);
    }
  };

  // Init map once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    const start = isValidCoord(value) ? value : DEFAULT_CENTER;
    const map = new maplibregl.Map({
      container: containerRef.current,
      style: MAP_STYLE_URL,
      center: [start.lng, start.lat],
      zoom: isValidCoord(value) ? 14 : 10,
    });
    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');
    map.on('error', (e: any) => {
      if (e?.error?.status || /Failed to fetch|NetworkError/i.test(e?.error?.message || '')) {
        setError('Map tiles could not be loaded. Is the maps service running?');
      }
    });
    mapRef.current = map;

    if (editable) {
      map.on('click', (e: any) => pick({ lat: e.lngLat.lat, lng: e.lngLat.lng }));
    }
    return () => {
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
      secondaryRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync primary marker
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !isValidCoord(value)) return;
    if (!markerRef.current) {
      const marker = new maplibregl.Marker({ color: '#2E7D32', draggable: editable })
        .setLngLat([value.lng, value.lat])
        .addTo(map);
      if (editable) {
        marker.on('dragend', () => {
          const p = marker.getLngLat();
          pick({ lat: p.lat, lng: p.lng });
        });
      }
      markerRef.current = marker;
    } else {
      markerRef.current.setLngLat([value.lng, value.lat]);
    }
    map.easeTo({ center: [value.lng, value.lat], zoom: Math.max(map.getZoom(), 13) });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value?.lat, value?.lng]);

  // Sync secondary marker + fit both
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (!isValidCoord(secondary)) {
      secondaryRef.current?.remove();
      secondaryRef.current = null;
      return;
    }
    if (!secondaryRef.current) {
      secondaryRef.current = new maplibregl.Marker({ color: '#1F2933' })
        .setLngLat([secondary.lng, secondary.lat])
        .setPopup(new maplibregl.Popup({ offset: 24 }).setText(secondaryLabel))
        .addTo(map);
    } else {
      secondaryRef.current.setLngLat([secondary.lng, secondary.lat]);
    }
    if (isValidCoord(value)) {
      const b = new maplibregl.LngLatBounds([value.lng, value.lat], [value.lng, value.lat]);
      b.extend([secondary.lng, secondary.lat]);
      map.fitBounds(b, { padding: 60, maxZoom: 15, duration: 600 });
    }
  }, [secondary?.lat, secondary?.lng, value?.lat, value?.lng, secondaryLabel]);

  const useGps = async () => {
    setError('');
    setBusy(true);
    try {
      const pos = await getCurrentPosition();
      await pick({ lat: pos.lat, lng: pos.lng });
    } catch (e: any) {
      setError(e.message || 'Unable to get your location.');
      setBusy(false);
    }
  };

  const runSearch = async () => {
    setError('');
    setBusy(true);
    try {
      const r = await searchPlaces(query, value);
      setResults(r);
      if (!r.length) setError('No matching places found.');
    } catch (e: any) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-2">
      {editable && (
        <div className="space-y-2">
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="flex-1 relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#6B7280]" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    runSearch();
                  }
                }}
                placeholder="Search address or place"
                className="w-full pl-9 pr-3 py-2.5 text-sm"
              />
            </div>
            <button type="button" onClick={runSearch} disabled={busy} className="btn-secondary">
              Search
            </button>
            <button type="button" onClick={useGps} disabled={busy} className="btn-primary">
              {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Crosshair className="w-3.5 h-3.5" />}
              Use my GPS
            </button>
          </div>
          {results.length > 0 && (
            <ul className="bg-white shadow-md divide-y divide-[#EFEDE6] text-xs">
              {results.map((r, i) => (
                <li key={i}>
                  <button
                    type="button"
                    className="w-full text-left px-3 py-2 hover:bg-[#EFEDE6] flex items-start gap-2"
                    onClick={() => {
                      setResults([]);
                      setQuery(r.label);
                      pick({ lat: r.lat, lng: r.lng }, r);
                    }}
                  >
                    <MapPin className="w-3.5 h-3.5 mt-0.5 text-[#2E7D32] shrink-0" />
                    {r.label}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
      {error && <div className="text-xs text-red-600 font-mono">{error}</div>}
      <div ref={containerRef} style={{ height }} className="w-full overflow-hidden bg-[#EFEDE6]" />
      {editable && (
        <div className="text-[10px] font-mono text-[#6B7280]">
          {isValidCoord(value)
            ? `${value.lat.toFixed(5)}, ${value.lng.toFixed(5)} — click the map or drag the pin to adjust`
            : 'Use GPS, search, or click the map to set a location'}
        </div>
      )}
    </div>
  );
}
