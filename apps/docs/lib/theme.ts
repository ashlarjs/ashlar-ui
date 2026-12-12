/** localStorage key for "light" | "dark" | "system". */
export const THEME_KEY = "theme";
/** localStorage key for the accent; applied as `data-accent` on <html>. Neutral, the default, has no attribute. */
export const ACCENT_KEY = "accent";
/** Same-tab broadcast when the theme or accent changes (storage events only reach other tabs). */
export const THEME_CHANGE_EVENT = "ashlar-theme-change";

export const ACCENTS = ["neutral", "blue", "green", "orange", "rose", "violet"] as const;
export type Accent = (typeof ACCENTS)[number];
export type ThemeMode = "light" | "dark" | "system";

/** Runs before paint (inlined in <head>) so the page never flashes the wrong theme or accent. */
export const themeScript = `(function(){try{var m=localStorage.getItem("${THEME_KEY}")||"system";var d=m==="dark"||(m==="system"&&matchMedia("(prefers-color-scheme: dark)").matches);var e=document.documentElement;e.classList.toggle("dark",d);e.style.colorScheme=d?"dark":"light";var a=localStorage.getItem("${ACCENT_KEY}");if(a&&a!=="neutral"&&${JSON.stringify(ACCENTS)}.indexOf(a)>-1)e.setAttribute("data-accent",a)}catch(_){}})()`;

/** Crossfade the whole page into a new theme or accent where the browser can, instead of a hard cut. */
function crossfade(change: () => void) {
  const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown };
  if (!doc.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return change();
  doc.documentElement.dataset.vt = "theme";
  const t = doc.startViewTransition(change) as { finished: Promise<void> };
  t.finished.finally(() => delete doc.documentElement.dataset.vt);
}

export function applyTheme(mode: ThemeMode) {
  localStorage.setItem(THEME_KEY, mode);
  crossfade(() => setTheme(mode));
}

function setTheme(mode: ThemeMode) {
  const dark = mode === "dark" || (mode === "system" && matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.classList.toggle("dark", dark);
  document.documentElement.style.colorScheme = dark ? "dark" : "light";
  window.dispatchEvent(new Event(THEME_CHANGE_EVENT));
}

export function applyAccent(accent: Accent) {
  localStorage.setItem(ACCENT_KEY, accent);
  crossfade(() => setAccent(accent));
}

function setAccent(accent: Accent) {
  if (accent === "neutral") document.documentElement.removeAttribute("data-accent");
  else document.documentElement.setAttribute("data-accent", accent);
  window.dispatchEvent(new Event(THEME_CHANGE_EVENT));
}

export function storedTheme(): ThemeMode {
  const v = localStorage.getItem(THEME_KEY);
  return v === "light" || v === "dark" ? v : "system";
}

export function storedAccent(): Accent {
  const v = localStorage.getItem(ACCENT_KEY) as Accent | null;
  return v && (ACCENTS as readonly string[]).includes(v) ? v : "neutral";
}

/** Calls `sync` whenever the theme or accent changes here or in another tab; returns the unsubscribe. */
export function onThemeChange(sync: () => void) {
  window.addEventListener(THEME_CHANGE_EVENT, sync);
  window.addEventListener("storage", sync);
  return () => {
    window.removeEventListener(THEME_CHANGE_EVENT, sync);
    window.removeEventListener("storage", sync);
  };
}
