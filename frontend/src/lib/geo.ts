import { mapsApi } from '@/lib/api';

/** Map style (tiles, fonts, sprites) is served by the backend maps service; no provider key in the browser. */
export const MAP_STYLE_URL = `${
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api'
}/maps/style.json`;

export interface LatLng {
  lat: number;
  lng: number;
}

export interface ResolvedPlace extends LatLng {
  address: string;
  city: string;
  state: string;
  pincode: string;
  label: string;
}

export function isValidCoord(c?: Partial<LatLng> | null): c is LatLng {
  return (
    !!c &&
    typeof c.lat === 'number' &&
    typeof c.lng === 'number' &&
    Number.isFinite(c.lat) &&
    Number.isFinite(c.lng)
  );
}

export function getCurrentPosition(): Promise<LatLng & { accuracy: number }> {
  return new Promise((resolve, reject) => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      reject(new Error('Geolocation is not supported by this browser.'));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) =>
        resolve({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracy: pos.coords.accuracy,
        }),
      (err) => {
        const messages: Record<number, string> = {
          1: 'Location permission denied. Allow location access in your browser and try again.',
          2: 'Your position could not be determined.',
          3: 'Timed out while getting your position.',
        };
        reject(new Error(messages[err.code] || 'Unable to get your location.'));
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 30000 }
    );
  });
}

export function distanceKm(a: LatLng, b: LatLng): number {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

export function formatDistance(km: number): string {
  return km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(1)} km`;
}

const EMPTY_PLACE = (point: LatLng): ResolvedPlace => ({
  ...point,
  address: '',
  city: '',
  state: '',
  pincode: '',
  label: '',
});

/** Reverse geocode via the backend maps service. Falls back to an empty place if it is unavailable. */
export async function reverseGeocode(point: LatLng): Promise<ResolvedPlace> {
  const res: any = await mapsApi.reverse(point.lat, point.lng);
  return res.place ? { ...EMPTY_PLACE(point), ...res.place } : EMPTY_PLACE(point);
}

/** Search places via the backend maps service, optionally biased toward `near`. */
export async function searchPlaces(query: string, near?: LatLng | null): Promise<ResolvedPlace[]> {
  if (!query.trim()) return [];
  const res: any = await mapsApi.geocode(query.trim(), isValidCoord(near) ? near : undefined);
  return res.places || [];
}
