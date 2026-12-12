const BASE = import.meta.env.BASE_URL.replace(/\/+$/, "");

/** Prefix a root-relative href with the site base (BASE_PATH). */
export function withBase(href: string): string {
  return href.startsWith("/") ? `${BASE}${href}` : href;
}

/** A pathname with the base removed, for comparing against hrefs. */
export function stripBase(pathname: string): string {
  const p = BASE && pathname.startsWith(BASE) ? pathname.slice(BASE.length) : pathname;
  return p.endsWith("/") ? p : `${p}/`;
}
