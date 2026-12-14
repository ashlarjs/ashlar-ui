const BASE = import.meta.env.BASE_URL.replace(/\/+$/, "");

/**
 * Prefix a root-relative href with the site base (BASE_PATH). Pages have no trailing slash
 * (`/docs/button`), so one is dropped: older links in the data still read `/docs/button/`.
 */
export function withBase(href: string): string {
  if (!href.startsWith("/")) return href;
  const [path, rest = ""] = href.split(/(?=[?#])/, 2) as [string, string?];
  return `${BASE}${path.length > 1 ? path.replace(/\/+$/, "") : path}${rest}`;
}

/** A pathname with the base removed, for comparing against hrefs. */
export function stripBase(pathname: string): string {
  const p = BASE && pathname.startsWith(BASE) ? pathname.slice(BASE.length) : pathname;
  return p.endsWith("/") ? p : `${p}/`;
}
