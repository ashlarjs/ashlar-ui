// Accents: the ten accent roles for each preset, in light and dark, written to
// styles/theme-accents.css. Each preset is a hue and a chroma; only the lightness is searched, so
// the colour keeps its strength and moves just far enough to meet the floors on the default
// theme's page, card and shell:
//   label on the solid, its hover and its pressed state ≥ 4.5:1
//   primary-text ≥ 4.5:1 on every page and on the subtle fill
//   ring ≥ 3:1 on every page
// Chroma drops only where sRGB runs out at that lightness.
//
//   node packages/tokens/scripts/gen-accents.mjs     → styles/theme-accents.css

import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");

/** name, [hue, chroma] in light mode, [hue, chroma] in dark mode. */
const ACCENTS = [
  ["blue", [262.88, 0.2152], [262.88, 0.1626]],
  ["green", [162.48, 0.1191], [163.22, 0.165]],
  ["orange", [41.12, 0.1787], [55.93, 0.1753]],
  ["rose", [17.59, 0.2352], [13.43, 0.1844]],
  ["violet", [302.32, 0.288], [305.5, 0.1889]],
];

/** Neutral is the default theme's own accent: the inverted ink, no hue. Written as is. */
const NEUTRAL = {
  light: {
    "--primary": "oklch(10% 0 0)",
    "--primary-hover": "oklch(22% 0 0)",
    "--primary-active": "oklch(30% 0 0)",
    "--primary-foreground": "oklch(100% 0 0)",
    "--primary-subtle": "oklch(10% 0 0 / 0.04)",
    "--primary-subtle-hover": "oklch(10% 0 0 / 0.08)",
    "--primary-border": "oklch(10% 0 0 / 0.14)",
    "--primary-text": "oklch(10% 0 0)",
    "--ring": "oklch(66% 0 0)",
    "--selection": "oklch(10% 0 0 / 0.14)",
  },
  dark: {
    "--primary": "oklch(98.5% 0 0)",
    "--primary-hover": "oklch(91% 0 0)",
    "--primary-active": "oklch(84% 0 0)",
    "--primary-foreground": "oklch(10% 0 0)",
    "--primary-subtle": "oklch(98.5% 0 0 / 0.06)",
    "--primary-subtle-hover": "oklch(98.5% 0 0 / 0.1)",
    "--primary-border": "oklch(98.5% 0 0 / 0.16)",
    "--primary-text": "oklch(98.5% 0 0)",
    "--ring": "oklch(58% 0 0)",
    "--selection": "oklch(98.5% 0 0 / 0.22)",
  },
};

/** The default theme's surfaces (globals.css): page, card, popover and shell. */
const MODES = {
  light: { pages: [1, 1, 1, 0.976], label: 1, dir: -1, start: 0.72, subtle: 0.1, subtleHover: 0.16, border: 0.32, selection: 0.22 },
  dark: { pages: [0.145, 0.225, 0.1822, 0.18], label: 0.1, dir: 1, start: 0.55, subtle: 0.16, subtleHover: 0.24, border: 0.42, selection: 0.4 },
};

const AA = 4.5;
const UI = 3;
const MARGIN = 0.1;
const STEP = 0.035;

// ---- colour maths: OKLCH → sRGB, WCAG contrast ----

function lchToRgb(L, C, H) {
  const h = (H * Math.PI) / 180;
  const [a, b] = [C * Math.cos(h), C * Math.sin(h)];
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}
const inGamut = (rgb) => rgb.every((c) => c >= -0.0005 && c <= 1.0005);
const toGamma = (c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * Math.max(0, c) ** (1 / 2.4) - 0.055);
const toLinear = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);

/** A colour: [L, C, H], chroma already inside sRGB. */
function fit(L, C, H) {
  while (C > 0.001 && !inGamut(lchToRgb(L, C, H))) C -= 0.001;
  return [L, C, H];
}
const srgb = ([L, C, H]) => lchToRgb(L, C, H).map((c) => Math.min(1, Math.max(0, toGamma(c))));
const grey = (L) => [L, 0, 0];
function luminance(c) {
  const [r, g, b] = srgb(c).map(toLinear);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(a, b) {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}
/** `fg` at `alpha` over `bg`, as luminance-ready sRGB blended the way browsers do. */
function over(fg, alpha, bg) {
  const [f, b] = [srgb(fg), srgb(bg)];
  const mixed = f.map((v, i) => v * alpha + b[i] * (1 - alpha));
  return { lum: 0.2126 * toLinear(mixed[0]) + 0.7152 * toLinear(mixed[1]) + 0.0722 * toLinear(mixed[2]) };
}
const contrastLum = (c, lum) => {
  const [x, y] = [luminance(c), lum].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};

/** Walk the lightness from `start` in `dir` until `ok` holds. */
function search(start, dir, C, H, ok, what) {
  for (let L = start; L > 0 && L < 1; L += dir * 0.0025) {
    const c = fit(L, C, H);
    if (ok(c)) return c;
  }
  throw new Error(`no colour meets the floor for ${what}`);
}

const fmt = ([L, C, H], alpha) => {
  const body = `${+(L * 100).toFixed(2)}% ${+C.toFixed(4)} ${+H.toFixed(2)}`;
  return alpha === undefined ? `oklch(${body})` : `oklch(${body} / ${alpha})`;
};

function roles(name, H, C, mode) {
  const m = MODES[mode];
  const pages = m.pages.map(grey);
  const label = grey(m.label);
  const floor = AA + MARGIN;
  // Hover and pressed move further from the label, so the solid's floor covers them. In dark mode
  // the solid also reads as link text (on every page and on its own subtle fill), so links and
  // buttons share one colour. Where it can, the solid also moves until its full chroma fits in
  // sRGB, so a preset never comes out greyer than it was asked to be.
  const readsAsText = (c) => {
    const subtle = pages.map((p) => over(c, m.subtle, p).lum);
    return pages.every((p) => contrast(c, p) >= floor) && subtle.every((lum) => contrastLum(c, lum) >= floor);
  };
  const legible = (c) => contrast(c, label) >= floor && (mode === "light" || readsAsText(c));
  let primary;
  try {
    primary = search(m.start, m.dir, C, H, (c) => legible(c) && c[1] >= C - 0.003, `${name} ${mode} primary`);
    if (Math.abs(primary[0] - search(m.start, m.dir, C, H, legible, "")[0]) > 0.12) throw new Error("too far");
  } catch {
    primary = search(m.start, m.dir, C, H, legible, `${name} ${mode} primary`);
  }
  const step = (n) => fit(primary[0] + m.dir * STEP * n, primary[1], H);
  const subtleOn = pages.map((p) => over(primary, m.subtle, p).lum);
  const text = search(primary[0], m.dir, primary[1], H, (c) =>
    pages.every((p) => contrast(c, p) >= floor) && subtleOn.every((lum) => contrastLum(c, lum) >= floor), `${name} ${mode} text`);
  const ring = search(primary[0], m.dir, primary[1], H, (c) => pages.every((p) => contrast(c, p) >= UI), `${name} ${mode} ring`);
  for (const [k, c] of [["hover", step(1)], ["active", step(2)]])
    if (contrast(c, label) < AA) throw new Error(`${name} ${mode} ${k}: label below ${AA}`);
  return {
    "--primary": fmt(primary),
    "--primary-hover": fmt(step(1)),
    "--primary-active": fmt(step(2)),
    "--primary-foreground": fmt(label),
    "--primary-subtle": fmt(primary, m.subtle),
    "--primary-subtle-hover": fmt(primary, m.subtleHover),
    "--primary-border": fmt(primary, m.border),
    "--primary-text": fmt(text),
    "--ring": fmt(ring),
    "--selection": fmt(primary, m.selection),
  };
}

// ---- output ----

const block = (selector, vars) =>
  `${selector} {\n${Object.entries(vars).map(([k, v]) => `  ${k}: ${v};`).join("\n")}\n}\n`;
const pair = (name, light, dark) =>
  block(`html[data-accent="${name}"],\n[data-accent="${name}"]`, light) +
  "\n" +
  block(`html[data-accent="${name}"].dark,\n.dark [data-accent="${name}"]`, dark);

let css = `/*
 * Accent presets, switched at runtime with data-accent on <html> (no attribute = neutral). The
 * attribute also works on any element, to give one section its own accent.
 * Each preset is a hue and a chroma; the lightness is searched until every role meets its floor on
 * the default page, card and shell: label on the solid, hover and pressed ≥ 4.5:1, primary-text
 * ≥ 4.5:1 on the page and the subtle fill, ring ≥ 3:1.
 * Generated by packages/tokens/scripts/gen-accents.mjs; do not edit. Import after the theme.
 */

`;
css += pair("neutral", NEUTRAL.light, NEUTRAL.dark);
for (const [name, [Hl, Cl], [Hd, Cd]] of ACCENTS) css += "\n" + pair(name, roles(name, Hl, Cl, "light"), roles(name, Hd, Cd, "dark"));

fs.writeFileSync(path.join(root, "styles/theme-accents.css"), css);
console.log(`accents: neutral + ${ACCENTS.length} → styles/theme-accents.css`);
