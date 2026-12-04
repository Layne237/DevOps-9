/**
 * Runtime configuration read from Vite env variables (set at build time).
 *
 * VITE_API_BASE_URL: where API calls go. Default "/api":
 * - local dev: Vite proxies /api to the gateway on :8080 (vite.config.ts);
 * - docker compose: the gateway serves both the web app and /api;
 * - Vercel: a rewrite /api/* -> backend VM will be added with task #10 (docs/runbooks/vercel.md).
 */
export const DEFAULT_API_BASE_URL = '/api';

/** Trims spaces and trailing slashes; an empty value falls back to the default. */
export function normalizeApiBaseUrl(raw: string | undefined): string {
  const value = (raw ?? '').trim().replace(/\/+$/, '');
  return value === '' ? DEFAULT_API_BASE_URL : value;
}

export const API_BASE_URL = normalizeApiBaseUrl(import.meta.env.VITE_API_BASE_URL);

/** Builds a full API URL: apiUrl('/orders') -> '/api/orders'. */
export function apiUrl(path: string, base: string = API_BASE_URL): string {
  return `${base}/${path.replace(/^\/+/, '')}`;
}
