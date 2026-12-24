import type { JSX } from "@solidjs/web";
import { Match, Switch, createUniqueId, omit, onSettled } from "solid-js";
import { cn } from "../lib/utils";
import { useLabels } from "./locale-provider";

/*
 * Cover artwork: an image, a still mesh gradient, or an animated field of ASCII characters, in a
 * custom or seeded palette. A seed (a post slug) keeps colours and pattern stable, so the same post
 * always gets the same cover and neighbouring posts look different.
 *
 *   <CoverArt image="/covers/warm.jpg" class="aspect-video" />
 *   <CoverArt seed="post-slug" class="aspect-video rounded-xl" />
 *   <CoverArt seed="post-slug" renderer="ascii" class="aspect-video" />
 *
 * shortcut: no WebGL shader renderer (that needs a shader background component); the CSS mesh is
 * the still frame such a shader would draw. Add `renderer="shader"` once one exists.
 */

/** A 32-bit hash of a string (FNV-1a). */
export function hashSeed(seed: string) {
  let h = 0x811c9dc5;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** Scrambles a hash so nearby seeds land far apart. */
function mixHash(h: number) {
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  h ^= h >>> 16;
  return h >>> 0;
}

const SCHEMES = [
  [0, 30, 60, 200],
  [0, 150, 180, 330],
  [0, 40, 180, 220],
] as const;
const LIGHTS = [58, 72, 86, 66];

/** A harmonious palette of `count` colours for a seed; the same seed always gives the same colours. */
export function seedPalette(seed: string, count = 4): string[] {
  const h = mixHash(hashSeed(seed));
  const hue = h % 360;
  const scheme = SCHEMES[(h >>> 9) % SCHEMES.length]!;
  const sat = 68 + ((h >>> 12) % 20);
  return Array.from({ length: count }, (_, i) => {
    const hh = (hue + scheme[i % scheme.length]! + Math.floor(i / scheme.length) * 15) % 360;
    return `hsl(${hh} ${Math.max(40, sat - i * 6)}% ${LIGHTS[i % LIGHTS.length]}%)`;
  });
}

/**
 * A still mesh gradient as CSS: one radial colour field per colour after the first, placed by the
 * seed. Use it as `background-image` over `background-color: colors[0]`.
 */
export function meshGradient(colors: string[], seed: string): string {
  const h = mixHash(hashSeed(seed));
  return colors
    .slice(1)
    .map((color, i) => {
      const r = mixHash(h ^ Math.imul(i + 1, 0x9e3779b9));
      const size = 55 + ((r >>> 16) % 30);
      // Fading to the same colour at zero alpha avoids the grey band `transparent` leaves.
      return `radial-gradient(circle at ${r % 101}% ${(r >>> 8) % 101}%, ${color} 0%, color-mix(in oklab, ${color} 0%, transparent) ${size}%)`;
    })
    .reverse()
    .join(", ");
}

const tint = (amount: number) => `color-mix(in oklch, var(--primary), var(--background) ${amount}%)`;
/** The theme colours when no palette or seed is given. */
const THEME_PALETTE = ["var(--background)", "var(--primary)", tint(55), tint(25)];
const ASCII_THEME_PALETTE = ["var(--border)", "var(--muted-foreground)", "var(--primary)", "var(--foreground)"];
const ASCII_CHARS = " .,:;+*?%S#@";

export type CoverArtProps = Omit<JSX.HTMLAttributes<HTMLDivElement>, "children"> & {
  /** An image URL drawn edge to edge. Wins over the renderer. */
  image?: string;
  /** The colours, or `"random"`. Defaults to seeded colours when `seed` is set, else the theme colours. */
  palette?: string[] | "random";
  /** Keeps a seeded palette and layout stable across renders and pages. */
  seed?: string;
  /** `css` draws a still mesh gradient; `ascii` an animated character field on a canvas. Default `css`. */
  renderer?: "css" | "ascii";
  /** The accessible name. Default "Cover art". */
  label?: string;
};

function resolvePalette(palette: CoverArtProps["palette"], seed: string | undefined, layout: string, theme: string[]) {
  if (Array.isArray(palette) && palette.length > 0) return palette;
  if (palette === "random" || seed !== undefined) return seedPalette(layout);
  return theme;
}

/** Cover artwork for a post, a project or a file tile. */
export function CoverArt(props: CoverArtProps) {
  const labels = useLabels("coverArt");
  const rest = omit(props, "class", "image", "palette", "seed", "renderer", "label");
  const fallbackSeed = createUniqueId();
  const layout = () => props.seed ?? fallbackSeed;
  const variant = () => (props.image !== undefined ? "image" : props.renderer === "ascii" ? "ascii" : "gradient");
  return (
    <div
      role="img"
      aria-label={props["aria-labelledby"] ? undefined : (props.label ?? labels().label)}
      data-slot="cover-art"
      data-variant={variant()}
      class={cn("@container relative isolate overflow-hidden bg-muted", props.class)}
      {...rest}
    >
      <Switch>
        <Match when={variant() === "image"}>
          <img src={props.image} alt="" draggable={false} class="absolute inset-0 size-full rounded-[inherit] object-cover media-outline" />
        </Match>
        <Match when={variant() === "gradient"}>
          <CoverGradient colors={resolvePalette(props.palette, props.seed, layout(), THEME_PALETTE)} seed={layout()} />
        </Match>
        <Match when={variant() === "ascii"}>
          <CoverAscii colors={resolvePalette(props.palette, props.seed, layout(), ASCII_THEME_PALETTE)} seed={layout()} />
        </Match>
      </Switch>
    </div>
  );
}

function CoverGradient(props: { colors: string[]; seed: string }) {
  return (
    <span
      aria-hidden="true"
      data-slot="cover-art-gradient"
      class="absolute inset-0"
      style={{ "background-color": props.colors[0], "background-image": meshGradient(props.colors, props.seed) }}
    />
  );
}

type Rgb = [number, number, number];

/** Any CSS colour (variables included) as RGB, read back through a 1×1 canvas. */
function toRgb(ctx: CanvasRenderingContext2D, probe: HTMLElement, value: string): Rgb {
  probe.style.color = "";
  probe.style.color = value;
  ctx.clearRect(0, 0, 1, 1);
  ctx.fillStyle = "black";
  ctx.fillStyle = getComputedStyle(probe).color;
  ctx.fillRect(0, 0, 1, 1);
  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
  return [r!, g!, b!];
}

/** A density field of monospace characters, paused offscreen and still under reduced motion. */
function CoverAscii(props: { colors: string[]; seed: string }) {
  let host!: HTMLDivElement;
  let canvas!: HTMLCanvasElement;

  onSettled(() => {
    const ctx = canvas.getContext("2d");
    const sample = document.createElement("canvas");
    sample.width = sample.height = 1;
    const sampleCtx = sample.getContext("2d", { willReadFrequently: true });
    if (!ctx || !sampleCtx) return;
    const probe = document.createElement("span");
    probe.style.display = "none";
    host.appendChild(probe);

    let stops: Rgb[] = [];
    let bg = "";
    let font = "ui-monospace, monospace";
    const resolveTheme = () => {
      probe.style.color = "var(--card)";
      bg = getComputedStyle(probe).color;
      font = getComputedStyle(host).getPropertyValue("--font-mono").trim() || font;
      stops = props.colors.map((c) => toRgb(sampleCtx, probe, c));
    };
    resolveTheme();

    const hash = hashSeed(props.seed);
    const p1 = (hash % 360) * (Math.PI / 180);
    const p2 = ((hash >>> 8) % 360) * (Math.PI / 180);
    const fx = 0.16 + ((hash >>> 16) % 7) * 0.02;
    const fy = 0.22 + ((hash >>> 20) % 7) * 0.02;
    const mql = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduced = mql.matches;
    let visible = true;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let raf = 0;

    const draw = (t: number) => {
      if (width <= 0 || height <= 0 || !stops.length) return;
      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);
      const cellW = 10;
      const cellH = 14;
      const cols = Math.ceil(width / cellW);
      const rows = Math.ceil(height / cellH);
      const ox = (width - cols * cellW) / 2 + cellW / 2;
      const oy = (height - rows * cellH) / 2 + cellH / 2;
      ctx.font = `600 11px ${font}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const phase = reduced ? 0 : t * 0.0008;
      const stopMax = Math.max(stops.length - 1, 1);
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const v =
            Math.sin(c * fx + phase + p1) * 0.35 + Math.cos(r * fy - phase * 0.8 + p2) * 0.35 + Math.sin(c * 0.11 + r * 0.14 + phase * 0.55) * 0.3;
          const norm = Math.max(0, Math.min(1, (v + 1) / 2));
          const ch = ASCII_CHARS[Math.min(ASCII_CHARS.length - 1, Math.floor(norm * ASCII_CHARS.length))]!;
          if (ch === " ") continue;
          const scaled = norm * stopMax;
          const i0 = Math.floor(scaled);
          const a = stops[Math.min(i0, stops.length - 1)]!;
          const b = stops[Math.min(stopMax, i0 + 1, stops.length - 1)]!;
          const mix = scaled - i0;
          const ch3 = (k: 0 | 1 | 2) => Math.round(a[k] + (b[k] - a[k]) * mix);
          ctx.fillStyle = `rgb(${ch3(0)} ${ch3(1)} ${ch3(2)} / ${(0.25 + norm * 0.72).toFixed(2)})`;
          ctx.fillText(ch, ox + c * cellW, oy + r * cellH);
        }
      }
      ctx.restore();
    };

    const resize = () => {
      const rect = host.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      draw(performance.now());
    };
    const tick = (now: number) => {
      draw(now);
      raf = visible && !reduced ? requestAnimationFrame(tick) : 0;
    };
    const syncLoop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      if (visible && !reduced) raf = requestAnimationFrame(tick);
      else draw(0);
    };

    const ro = new ResizeObserver(resize);
    ro.observe(host);
    const io = new IntersectionObserver(([entry]) => {
      visible = Boolean(entry?.isIntersecting);
      syncLoop();
    });
    io.observe(host);
    // Re-read the colours when the theme or accent changes.
    const mo = new MutationObserver(() => {
      resolveTheme();
      draw(performance.now());
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "style", "data-accent", "data-theme"] });
    const onMotion = () => {
      reduced = mql.matches;
      syncLoop();
    };
    mql.addEventListener("change", onMotion);
    resize();
    syncLoop();
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      mo.disconnect();
      mql.removeEventListener("change", onMotion);
      probe.remove();
    };
  });

  return (
    <div ref={host} aria-hidden="true" data-slot="cover-art-ascii" class="absolute inset-0">
      <canvas ref={canvas} class="block size-full" />
    </div>
  );
}
