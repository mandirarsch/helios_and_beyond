const BASE = (import.meta.env.BASE_URL || '/').replace(/\/$/, '');

/**
 * Prefixes an internal path with Astro's configured `base` URL so links and images
 * work both at root (`/`) and on subpath hosts like GitHub Pages (`/astro-journal/`).
 */
export function withBase(path: string): string {
  if (!path) return `${BASE}/`;
  if (/^https?:\/\//i.test(path) || path.startsWith('#')) return path;
  const clean = path.startsWith('/') ? path : `/${path}`;
  return `${BASE}${clean}`;
}
