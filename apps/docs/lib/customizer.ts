/*
 * The docs' token customizer: design tokens a reader can change live (fonts, radius, panel radius
 * and material, corner shape, the dark page tone), saved in localStorage and applied as one <style> block.
 *
 * `tokenCss` is the single source: the drawer applies it, the before-paint script runs the same
 * function (serialised, so it must stay self-contained: no imports, no outer constants), and
 * "Copy CSS" hands the same text to the reader for their own globals.css.
 */

export type TokenSettings = {
  /** Multiplier on --radius: every radius token scales with it. */
  radius: number;
  /** The shared radius of floating panels (Popover, the Command palette), as a step of the scale. */
  overlay: "lg" | "xl" | "2xl" | "3xl";
  /** "squircle" keeps the continuous corners where supported; "round" uses circular arcs everywhere. */
  corners: "squircle" | "round";
  /** Dark page lightness, OKLCH L in %. Every dark surface steps from it. */
  darkPage: number;
  /** Floating panels: an opaque popover colour, or translucent with the page blurred behind. */
  material: "solid" | "frosted";
  /** The interface face. */
  font: "inter" | "system";
  /** The face for titles. */
  heading: "inter" | "system" | "serif";
};

export const TOKEN_DEFAULTS: TokenSettings = {
  radius: 1,
  overlay: "2xl",
  corners: "squircle",
  darkPage: 20.5,
  material: "solid",
  font: "inter",
  heading: "inter",
};
export const TOKENS_KEY = "ashlar-tokens";
export const TOKENS_STYLE_ID = "ashlar-tokens";

/**
 * The CSS for a set of tokens; empty when every value is the default. Self-contained (see above).
 * `page`: selectors one step stronger (html:root, html.dark), because the page's block can load
 * before the site's own stylesheet, which would otherwise win on order. The copy stays plain.
 */
export function tokenCss(s: TokenSettings, page = false): string {
  const D = { radius: 1, overlay: "2xl", darkPage: 20.5 };
  // System faces first, then the CJK faces the token chain carries.
  const SYSTEM =
    '-apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, "PingFang TC", "PingFang SC", "Hiragino Sans", "Microsoft JhengHei", "Microsoft YaHei", sans-serif';
  const SERIF = '"Newsreader Variable", "Newsreader", "Noto Serif SC Variable", ui-serif, Georgia, "Songti SC", serif';
  const STEP: Record<string, number> = { lg: 1, xl: 1.4, "2xl": 1.8, "3xl": 2.2 };
  const n = (v: number) => String(Math.round(v * 1000) / 1000);
  const ROOT = page ? "html:root" : ":root";
  const DARK = page ? "html.dark" : ".dark";
  const root: string[] = [];
  const squircle: string[] = [];
  const out: string[] = [];
  if (s.radius !== D.radius) {
    root.push(`  --radius: ${n(0.625 * s.radius)}rem;`);
    squircle.push(`    --radius: ${n(1 * s.radius)}rem;`);
  }
  if (s.overlay !== D.overlay) {
    root.push(`  --radius-overlay: min(calc(var(--radius) * ${STEP[s.overlay]}), var(--radius-max));`);
  }
  if (s.material === "frosted") {
    root.push("  --overlay-alpha: 74%;", "  --overlay-backdrop: blur(24px) saturate(1.6);");
  }
  if (s.font === "system") root.push(`  --sans-font: ${SYSTEM};`, "  --sans-font-features: normal;");
  if (s.heading !== "inter") {
    root.push(`  --heading-font: ${s.heading === "serif" ? SERIF : SYSTEM};`, "  --heading-font-features: normal;");
  }
  if (root.length) out.push(`${ROOT} {\n${root.join("\n")}\n}`);
  if (s.corners === "round") {
    // Undo the squircle scale-up (a circular arc reads larger at the same radius) and its corners.
    out.push(
      `@supports (corner-shape: squircle) {\n  ${ROOT} {\n    --radius: ${n(0.625 * s.radius)}rem;\n    --radius-max: 1.375rem;\n  }\n  * {\n    corner-shape: round !important;\n  }\n}`,
    );
  } else if (squircle.length) {
    out.push(`@supports (corner-shape: squircle) {\n  ${ROOT} {\n${squircle.join("\n")}\n  }\n}`);
  }
  if (s.darkPage !== D.darkPage) {
    // The ladder keeps its steps: wells sink below the page, code and shell sit above, cards above those.
    const L = s.darkPage;
    const tone = (d: number) => `oklch(${n(L + d)}% 0 0)`;
    out.push(
      [
        `${DARK} {`,
        `  --background: ${tone(0)};`,
        `  --well: ${tone(-2.5)};`,
        `  --code: ${tone(3)};`,
        `  --shell: ${tone(3)};`,
        `  --card: ${tone(6)};`,
        `  --popover: ${tone(6)};`,
        "}",
      ].join("\n"),
    );
  }
  return out.join("\n\n");
}

/** Reads saved settings, falling back to the defaults for anything missing or invalid. */
export function storedTokens(): TokenSettings {
  try {
    const raw = JSON.parse(localStorage.getItem(TOKENS_KEY) ?? "{}") as Partial<TokenSettings>;
    return { ...TOKEN_DEFAULTS, ...raw };
  } catch {
    return { ...TOKEN_DEFAULTS };
  }
}

/** Saves the settings and writes their CSS into the page. */
export function applyTokens(s: TokenSettings) {
  const css = tokenCss(s, true);
  try {
    if (css) localStorage.setItem(TOKENS_KEY, JSON.stringify(s));
    else localStorage.removeItem(TOKENS_KEY);
  } catch {
    // Private mode: still apply for this visit.
  }
  let el = document.getElementById(TOKENS_STYLE_ID) as HTMLStyleElement | null;
  if (!el) {
    el = document.createElement("style");
    el.id = TOKENS_STYLE_ID;
    document.head.append(el);
  }
  el.textContent = css;
}

/** Before paint (inlined in <head>): the saved tokens, so a customised page never flashes the defaults. */
export const tokensScript = `(function(){try{var s=localStorage.getItem(${JSON.stringify(TOKENS_KEY)});if(!s)return;var t=Object.assign(${JSON.stringify(TOKEN_DEFAULTS)},JSON.parse(s));var css=(${tokenCss.toString()})(t,true);if(!css)return;var el=document.createElement("style");el.id=${JSON.stringify(TOKENS_STYLE_ID)};el.textContent=css;document.head.appendChild(el);}catch(_){}})()`;
