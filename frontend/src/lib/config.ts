/**
 * Public API gateway URL, taken only from the env file (NEXT_PUBLIC_API_URL in .env.local / hosting env vars).
 * Next.js inlines it at build time, so it must be set when building.
 */
const url = process.env.NEXT_PUBLIC_API_URL;

if (!url) {
  throw new Error('NEXT_PUBLIC_API_URL is not set. Add it to frontend/.env.local (or the hosting env vars) and rebuild.');
}

export const API_BASE_URL = url.replace(/\/+$/, '');
