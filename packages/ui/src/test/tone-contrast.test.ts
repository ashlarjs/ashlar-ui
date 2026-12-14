import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// Vitest serves `?raw` CSS imports empty, so read the theme from disk.
const css = readFileSync(`${import.meta.dirname}/../../../tokens/styles/globals.css`, "utf8");

// Measures a selected SegmentedControl tone (ASH-116): `--<tone>-text` on its `--<tone>-subtle` thumb, over
// the muted track, over the page or a card. Colours come straight from the theme file.

type RGBA = [number, number, number, number];

function block(selector: string): Record<string, string> {
  const start = css.indexOf(`${selector} {`);
  const body = css.slice(start, css.indexOf("\n}", start));
  return Object.fromEntries([...body.matchAll(/--([\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));
}

function oklch(value: string): RGBA {
  const m = /^oklch\(([\d.]+)%\s+([\d.]+)\s+([\d.]+)(?:\s*\/\s*([\d.]+))?\)$/.exec(value);
  if (!m) throw new Error(`not an oklch colour: ${value}`);
  const [L, C, h, a] = [Number(m[1]) / 100, Number(m[2]), (Number(m[3]) * Math.PI) / 180, m[4] == null ? 1 : Number(m[4])];
  const A = C * Math.cos(h);
  const B = C * Math.sin(h);
  const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3;
  const mm = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3;
  const s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3;
  const lin = [4.0767416621 * l - 3.3077115913 * mm + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * mm - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * mm + 1.707614701 * s];
  const enc = (x: number) => {
    const c = Math.min(1, Math.max(0, x));
    return c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055;
  };
  return [enc(lin[0]!), enc(lin[1]!), enc(lin[2]!), a];
}

const over = (top: RGBA, under: RGBA): RGBA => [0, 1, 2].map((i) => top[i]! * top[3] + under[i]! * (1 - top[3])).concat(1) as RGBA;
const lum = (c: RGBA) => {
  const f = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
};
const ratio = (a: RGBA, b: RGBA) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x! + 0.05) / (y! + 0.05);
};

const themes = { light: block(":root"), dark: { ...block(":root"), ...block(".dark") } };
const resolve = (vars: Record<string, string>, name: string): string => {
  const v = vars[name]!;
  const ref = /^var\(--([\w-]+)\)$/.exec(v);
  return ref ? resolve(vars, ref[1]!) : v;
};

describe("SegmentedControl tone contrast (ASH-116)", () => {
  for (const [theme, vars] of Object.entries(themes)) {
    for (const surface of ["background", "card"]) {
      for (const tone of ["success", "destructive"]) {
        it(`${tone} text on its selected thumb, ${theme}, on ${surface}: at least 4.5:1`, () => {
          const track = over(oklch(resolve(vars, "muted")), oklch(resolve(vars, surface)));
          const thumb = over(oklch(resolve(vars, `${tone}-subtle`)), track);
          const text = over(oklch(resolve(vars, `${tone}-text`)), thumb);
          expect(ratio(text, thumb)).toBeGreaterThanOrEqual(4.5);
        });
      }
    }
  }
});
