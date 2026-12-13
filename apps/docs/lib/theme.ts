/** localStorage key for "light" | "dark" | "system". */
export const THEME_KEY = "theme";
/** localStorage key for the accent; applied as `data-accent` on <html>. Neutral, the default, has no attribute. */
export const ACCENT_KEY = "accent";
/** Same-tab broadcast when the theme or accent changes (storage events only reach other tabs). */
export const THEME_CHANGE_EVENT = "ashlar-theme-change";

export const ACCENTS = ["neutral", "blue", "green", "orange", "rose", "violet"] as const;
export type Preset = (typeof ACCENTS)[number];
export type CustomAccent = `#${string}`;
export type Accent = Preset | CustomAccent;
export const isCustom = (value: string): value is CustomAccent => /^#[0-9a-f]{6}$/i.test(value);

// Kept self-contained so the pre-paint script and the live picker make the same choice.
export function contrast(hex: string) {
  const [r, g, b] = [1, 3, 5].map(i => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  const l = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  const black = (l + 0.05) / 0.05;
  const white = 1.05 / (l + 0.05);
  return { ink: black >= white ? "black" : "white", ratio: Math.max(black, white) };
}

export function customStyle(hex: CustomAccent) {
  return { "--picked": hex, "--picked-ink": contrast(hex).ink };
}
export type ThemeMode = "light" | "dark" | "system";

/** Runs before paint (inlined in <head>) so the page never flashes the wrong theme or accent. */
export const themeScript = `(function(){
  var scheme = matchMedia("(prefers-color-scheme: dark)");
  function syncTheme() {
    try {
      var root = document.documentElement;
      var mode = localStorage.getItem("${THEME_KEY}") || "system";
      var dark = mode === "dark" || (mode === "system" && scheme.matches);
      root.classList.toggle("dark", dark);
      root.style.colorScheme = dark ? "dark" : "light";
      var a = localStorage.getItem("${ACCENT_KEY}");
      if (a && /^#[0-9a-f]{6}$/i.test(a)) {
        root.dataset.accent = "custom";
        root.style.setProperty("--picked", a);
        root.style.setProperty("--picked-ink", (${contrast.toString()})(a).ink);
      } else if (a && a !== "neutral" && ${JSON.stringify(ACCENTS)}.includes(a)) {
        root.dataset.accent = a;
      } else root.removeAttribute("data-accent");
    } catch (_) {}
  }
  syncTheme();
  document.addEventListener("astro:after-swap", syncTheme);
  scheme.addEventListener("change", syncTheme);
})()`;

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
  const root = document.documentElement;
  if (isCustom(accent)) {
    for (const [key, value] of Object.entries(customStyle(accent))) root.style.setProperty(key, value);
    root.dataset.accent = "custom";
  } else {
    root.style.removeProperty("--picked");
    root.style.removeProperty("--picked-ink");
    if (accent === "neutral") root.removeAttribute("data-accent");
    else root.dataset.accent = accent;
  }
  window.dispatchEvent(new Event(THEME_CHANGE_EVENT));
}

export function storedTheme(): ThemeMode {
  const v = localStorage.getItem(THEME_KEY);
  return v === "light" || v === "dark" ? v : "system";
}

export function storedAccent(): Accent {
  const v = localStorage.getItem(ACCENT_KEY) as Accent | null;
  return v && (isCustom(v) || (ACCENTS as readonly string[]).includes(v)) ? v : "neutral";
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
