import { prefetch } from "astro:prefetch";

const MAX_ENTRIES = 30;
const cache = new Map<string, string>();
const inflight = new Map<string, Promise<string | undefined>>();
let installed = false;

function keyFor(url: URL) {
  return url.pathname + url.search;
}

function remember(key: string, html: string) {
  cache.delete(key);
  cache.set(key, html);
  if (cache.size > MAX_ENTRIES) {
    const oldest = cache.keys().next().value;
    if (oldest !== undefined) cache.delete(oldest);
  }
}

/** Preload same-origin route HTML into the in-memory LRU cache (or Astro prefetch in dev). */
export function warmRoute(href: string) {
  if (import.meta.env.DEV) {
    prefetch(href);
    return;
  }
  const url = new URL(href, location.href);
  if (url.origin !== location.origin) return;
  const key = keyFor(url);
  if (cache.has(key) || inflight.has(key)) return;
  const pending = fetch(url.href, { headers: { Accept: "text/html" } })
    .then(async res => {
      if (!res.ok || !res.headers.get("content-type")?.includes("text/html")) return undefined;
      const html = await res.text();
      remember(key, html);
      return html;
    })
    .catch(() => undefined)
    .finally(() => { inflight.delete(key); });
  inflight.set(key, pending);
}

export function installRouteCache() {
  if (installed || import.meta.env.DEV || typeof document === "undefined") return;
  installed = true;
  document.addEventListener("astro:before-preparation", event => {
    if (event.formData || event.to.origin !== location.origin) return;
    const key = keyFor(event.to);
    const cached = cache.get(key);
    const pending = inflight.get(key);
    const original = event.loader;
    if (cached !== undefined) {
      remember(key, cached);
      event.loader = async () => {
        event.newDocument = new DOMParser().parseFromString(cached, "text/html");
      };
      return;
    }
    if (pending) {
      event.loader = async () => {
        const html = await pending;
        if (html !== undefined) {
          event.newDocument = new DOMParser().parseFromString(html, "text/html");
        } else {
          await original();
        }
      };
      return;
    }
    event.loader = async () => {
      await original();
      if (event.newDocument?.documentElement) {
        remember(key, "<!DOCTYPE html>\n" + event.newDocument.documentElement.outerHTML);
      }
    };
  });
}

installRouteCache();
