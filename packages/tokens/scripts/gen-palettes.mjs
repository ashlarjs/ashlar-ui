// Palettes: whole-theme presets switched with data-palette, each grown from four stops (light
// to dark). Light mode reads the light end as paper and the dark end as ink; dark mode reverses
// them. Every derived role is pushed along its stops until it meets the same contrast floors as
// the neutral theme, so a palette never trades legibility for mood.
//
//   node packages/tokens/scripts/gen-palettes.mjs     → styles/theme-palettes.css, palettes.json

import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");

/**
 * The default theme as a palette, so pickers can offer it beside the others. It brings no roles
 * (the theme already is it): only its stops, for bg-silk. On <html> it means "no data-palette".
 * Stops: background, neutral 300 and 500, foreground (near black).
 */
const ORIGINAL = ["original", "AshlarUI Original", "The default theme", "Paper white and ink, with no tint at all.", ["#FFFFFF", "#D4D4D4", "#737373", "#0A0A0A"]];

/** id, display name (two words: the second is set in italic), collection, line, stops light → dark. */
const PALETTES = [
  ["wonder-horizon", "Wonder Horizon", "Brand launch · Iridescent dusk", "Velvet dark sky melting into iridescent dusk.", ["#D7B7A6", "#C64A9E", "#4F6A7E", "#0D0614"]],
  ["keynote-solar", "Keynote Solar", "Keynote stage · Solar rise", "Midnight obsidian warming into liquid dawn.", ["#F4D5A6", "#D6652E", "#212D52", "#08080B"]],
  ["velvet-eclipse", "Velvet Eclipse", "Cinema premiere · Nocturne", "Antique champagne and smoked ruby on jet black.", ["#CFA06A", "#9A2E4B", "#3E254D", "#0A070A"]],
  ["aurora-slate", "Aurora Slate", "Precision dark · Nordic glow", "Calm arctic teal rising beneath deep midnight.", ["#BBE9F4", "#2B8B84", "#243D78", "#060B10"]],
  ["opera-rose", "Opera Rose", "Couture runway · Blush dusk", "Powdered pearl and muted rose over velvet noir.", ["#F0D5D4", "#B55B72", "#493148", "#0D080B"]],
  ["kyoto-dusk", "Kyoto Dusk", "Eastern twilight · Mineral", "Warm temple lantern meeting celadon twilight mist.", ["#E8D5B8", "#5B8A85", "#273852", "#0A0D0E"]],
  ["glacier-violet", "Glacier Violet", "Atelier night · Silver iris", "Frosty silver fading through smoked iris haze.", ["#DDE4F4", "#7C6EB8", "#2A436E", "#080912"]],
  ["copper-mirage", "Copper Mirage", "Architectural bronze · Heat", "Brushed warm sand glowing into burnished copper.", ["#EDD4BA", "#B5633A", "#472B24", "#0B0807"]],
  ["emerald-nocturne", "Emerald Nocturne", "Botanical night · Deep jade", "Moonlit dew rising above dark pine and peacock blue.", ["#D4EAE0", "#2E7D6B", "#18364A", "#060D0C"]],
  ["titanium-mist", "Titanium Mist", "Monolith series · Titanium", "Liquid platinum light rising over pure obsidian.", ["#E6E4DF", "#8E8B86", "#3A4654", "#07080A"]],
];

// ---- colour maths: sRGB ⇄ OKLab, mixing in OKLab, WCAG contrast ----

const hexToRgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
const toLinear = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const toGamma = (c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);

function rgbToOklab([r, g, b]) {
  [r, g, b] = [r, g, b].map(toLinear);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

function oklabToRgb([L, a, b]) {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ].map((c) => Math.min(1, Math.max(0, toGamma(c))));
}

/** A colour: OKLab coordinates. */
const lab = (hex) => rgbToOklab(hexToRgb(hex));
const WHITE = lab("#FFFFFF");
const BLACK = lab("#000000");
/** a → b by t (0 = a, 1 = b), in OKLab. */
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

function luminance(c) {
  const [r, g, b] = oklabToRgb(c).map(toLinear);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
/** `fg` at `alpha` over the opaque `bg`, as an opaque colour (blended in sRGB, as browsers do). */
function over(fg, alpha, bg) {
  const f = oklabToRgb(fg);
  const b = oklabToRgb(bg);
  return rgbToOklab(f.map((v, i) => v * alpha + b[i] * (1 - alpha)));
}
function contrast(a, b) {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}
/** The smallest step from `from` towards `to` (0…1) where `ok` holds; throws if none does. */
function pushUntil(from, to, ok, what) {
  for (let t = 0; t <= 1.0001; t += 0.01) {
    const c = mix(from, to, t);
    if (ok(c)) return c;
  }
  throw new Error(`no colour meets the floor for ${what}`);
}

function oklch([L, a, b], alpha) {
  const C = Math.hypot(a, b);
  const H = C < 0.0005 ? 0 : ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360;
  const body = `${(L * 100).toFixed(2)}% ${C.toFixed(4)} ${H.toFixed(2)}`;
  return alpha === undefined ? `oklch(${body})` : `oklch(${body} / ${alpha})`;
}

// ---- the roles ----

const AA = 4.5;
const UI = 3;

function lightRoles([p1, p2, p3, p4]) {
  // Lift rich horizon highlights toward paper lightness while preserving their hue tint.
  const paper = pushUntil(p1, WHITE, (c) => c[0] >= 0.955, "light paper");
  const background = paper;
  const card = mix(paper, WHITE, 0.65);
  const shell = mix(paper, p3, 0.055);
  const pages = [background, card, shell];
  const readsOn = (c, floor) => pages.every((bg) => contrast(c, bg) >= floor);

  // Muted text: the ink, lightened towards the paper as far as it still reads.
  const muted = pushUntil(mix(p4, paper, 0.62), p4, (c) => readsOn(c, AA + 0.1), "light muted text");
  const primary = pushUntil(p2, p4, (c) => contrast(c, paper) >= AA + 0.1 && readsOn(c, AA + 0.1), "light primary");
  const ring = pushUntil(p2, p4, (c) => readsOn(c, UI), "light ring");
  const tertiaryAlpha = alphaFor(p4, pages, UI, 0.44);

  return {
    surfaces: {
      "--background": oklch(background),
      "--card": oklch(card),
      "--popover": oklch(card),
      "--shell": oklch(shell),
      "--shell-border": oklch(p4, 0.05),
      "--code": oklch(mix(paper, WHITE, 0.4)),
      "--surface-sunken": oklch(p4, 0.045),
      "--surface-standout": oklch(p4),
      "--standout-foreground": oklch(paper),
      "--foreground": oklch(p4),
      "--card-foreground": oklch(p4),
      "--popover-foreground": oklch(p4),
      "--secondary-foreground": oklch(p4),
      "--accent-foreground": oklch(p4),
      "--tag-default-text": oklch(p4),
      "--muted-foreground": oklch(muted),
      "--fg-tertiary": oklch(p4, tertiaryAlpha),
      "--fg-disabled": oklch(p4, 0.3),
      "--fill-hover": oklch(p4, 0.045),
      "--fill-active": oklch(p4, 0.085),
      "--fill-strong": oklch(p4, 0.14),
      "--border": oklch(p4, 0.07),
      "--border-subtle": oklch(p4, 0.04),
      "--border-strong": oklch(p4, 0.12),
      "--border-control": oklch(p4, 0.36),
      "--input": oklch(p4, 0.08),
      "--tag-default-fill": oklch(p4, 0.06),
      "--scrollbar": oklch(p4, 0.16),
      "--scrollbar-hover": oklch(p4, 0.28),
    },
    accent: accentRoles(primary, paper, p4, ring, p1, 0.45, "light"),
  };
}

function darkRoles([p1, p2, p3, p4]) {
  const background = p4;
  const shell = mix(background, p3, 0.14);
  const popover = mix(background, p3, 0.22);
  const card = mix(background, p3, 0.28);
  const ink = pushUntil(p1, WHITE, (c) => c[0] >= 0.92, "dark ink");
  const pages = [background, shell, card];
  const readsOn = (c, floor) => pages.every((bg) => contrast(c, bg) >= floor);

  const muted = pushUntil(mix(ink, p4, 0.5), ink, (c) => readsOn(c, AA + 0.1), "dark muted text");
  const primary = pushUntil(p2, ink, (c) => contrast(c, background) >= AA + 0.1 && readsOn(c, AA + 0.1), "dark primary");
  const ring = pushUntil(p2, ink, (c) => readsOn(c, UI), "dark ring");
  const tertiaryAlpha = alphaFor(ink, pages, UI, 0.36);

  return {
    surfaces: {
      "--background": oklch(background),
      "--card": oklch(card),
      "--popover": oklch(popover),
      "--shell": oklch(shell),
      "--shell-border": oklch(ink, 0.045),
      "--code": oklch(mix(background, p3, 0.18)),
      "--surface-sunken": oklch(BLACK, 0.35),
      "--surface-standout": oklch(ink),
      "--standout-foreground": oklch(p4),
      "--foreground": oklch(ink),
      "--card-foreground": oklch(ink),
      "--popover-foreground": oklch(ink),
      "--secondary-foreground": oklch(ink),
      "--accent-foreground": oklch(ink),
      "--tag-default-text": oklch(ink),
      "--muted-foreground": oklch(muted),
      "--fg-tertiary": oklch(ink, tertiaryAlpha),
      "--fg-disabled": oklch(ink, 0.245),
      "--fill-hover": oklch(ink, 0.06),
      "--fill-active": oklch(ink, 0.1),
      "--fill-strong": oklch(ink, 0.16),
      "--border": oklch(ink, 0.06),
      "--border-subtle": oklch(ink, 0.035),
      "--border-strong": oklch(ink, 0.11),
      "--border-control": oklch(ink, 0.3),
      "--input": oklch(ink, 0.07),
      "--tag-default-fill": oklch(ink, 0.08),
      "--scrollbar": oklch(ink, 0.16),
      "--scrollbar-hover": oklch(ink, 0.28),
    },
    accent: accentRoles(primary, background, ink, ring, p2, 0.36, "dark"),
  };
}

/** The ten accent roles around a primary solid whose label is `label`, on `page`. */
function accentRoles(primary, label, toward, ring, selection, selectionAlpha, mode) {
  const hover = mix(primary, toward, 0.12);
  const active = mix(primary, toward, 0.24);
  for (const [name, c] of [["hover", hover], ["active", active]])
    if (contrast(c, label) < AA) throw new Error(`${mode} primary-${name} label < ${AA}`);
  return {
    "--primary": oklch(primary),
    "--primary-hover": oklch(hover),
    "--primary-active": oklch(active),
    "--primary-foreground": oklch(label),
    "--primary-subtle": oklch(primary, mode === "dark" ? 0.16 : 0.1),
    "--primary-subtle-hover": oklch(primary, mode === "dark" ? 0.24 : 0.16),
    "--primary-border": oklch(primary, mode === "dark" ? 0.42 : 0.32),
    "--primary-text": oklch(primary),
    "--ring": oklch(ring),
    "--selection": oklch(selection, selectionAlpha),
  };
}

/** The smallest alpha ≥ `start` at which `ink` over every page reaches `floor`. */
function alphaFor(ink, pages, floor, start) {
  for (let a = start; a <= 1; a += 0.01)
    if (pages.every((bg) => contrast(over(ink, a, bg), bg) >= floor)) return Number(a.toFixed(2));
  throw new Error("no alpha meets the floor");
}

// ---- output ----

const block = (selector, vars) =>
  `${selector} {\n${Object.entries(vars)
    .map(([k, v]) => `  ${k}: ${v};`)
    .join("\n")}\n}\n`;

let css = `/*
 * Palettes: whole-theme presets switched with data-palette on <html> (or on any element, for one
 * section). Each grows from four stops, light to dark: light mode is paper on the light end and ink
 * on the dark end, dark mode the reverse. Text, the accent and the ring meet the theme's floors on
 * the page, the card and the shell (text ≥ 4.5:1, tertiary text and the ring ≥ 3:1).
 * A palette brings its own accent; a data-accent next to it wins. Status colours, charts and tags
 * stay as they are. --palette-1…4 hold the raw stops, for gradients such as bg-silk.
 * "original" is the default theme itself: it sets only the stops, so a card can show it.
 * Generated by packages/tokens/scripts/gen-palettes.mjs; do not edit. Import after the theme.
 */
`;

{
  const [id, , , , stops] = ORIGINAL;
  const sel = `[data-palette="${id}"]`;
  css += `\n/* ${id}: the default theme, stops only */\n`;
  css += block(`html${sel},\n${sel}`, Object.fromEntries(stops.map((s, i) => [`--palette-${i + 1}`, s.toLowerCase()])));
}

for (const [id, , , , stops] of PALETTES) {
  const p = stops.map(lab);
  const light = lightRoles(p);
  const dark = darkRoles(p);
  const raw = Object.fromEntries(stops.map((s, i) => [`--palette-${i + 1}`, s.toLowerCase()]));
  const sel = `[data-palette="${id}"]`;
  css += `\n/* ${id} */\n`;
  css += block(`html${sel},\n${sel}`, { ...raw, ...light.surfaces });
  css += block(`html${sel}:not([data-accent]),\n${sel}:not([data-accent])`, light.accent);
  css += block(`html${sel}.dark,\n.dark ${sel}`, dark.surfaces);
  css += block(`html${sel}.dark:not([data-accent]),\n.dark ${sel}:not([data-accent])`, dark.accent);
}

css += `
/*
 * A silk surface: the palette's stops laid on a diagonal, light at the top left and dark at the
 * bottom right, with a soft sheen and a fine grain. The top left stays light for about the first
 * half, so ink text set there reads; paper text belongs at the bottom right.
 * Reads --palette-1…4, so put it inside a [data-palette] element (or under a palette on <html>).
 */
@utility bg-silk {
  background-color: var(--palette-3, var(--shell));
  background-image:
    url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .5 0 0 0 0 .5 0 0 0 0 .5 0 0 0 .07 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E"),
    radial-gradient(130% 80% at 12% 6%, color-mix(in oklab, var(--palette-1) 90%, transparent), transparent 64%),
    linear-gradient(
      135deg,
      var(--palette-1) 0%,
      color-mix(in oklab, var(--palette-1), var(--palette-2)) 26%,
      var(--palette-2) 44%,
      color-mix(in oklab, var(--palette-2), var(--palette-3)) 58%,
      var(--palette-3) 70%,
      var(--palette-4) 100%
    );
}
`;

fs.writeFileSync(path.join(root, "styles/theme-palettes.css"), css);
fs.writeFileSync(
  path.join(root, "palettes.json"),
  JSON.stringify(
    [ORIGINAL, ...PALETTES].map(([id, name, collection, line, stops]) => ({ id, name, collection, line, stops })),
    null,
    2,
  ) + "\n",
);
console.log(`palettes: ${PALETTES.length} + original → styles/theme-palettes.css, palettes.json`);
