import type { JSX } from "@solidjs/web";
import { createEffect, omit, onSettled } from "solid-js";
import { GRAIN_TILE, mountShaderField, onThemeChange, resolveColors, type ShaderField } from "../lib/shader-field";
import { cn } from "../lib/utils";

/*
 * Dusk: a night sky with light rising from the horizon, melting through the palette's colours.
 *
 *   <Dusk preset="iris" class="min-h-[36rem]"><Hero /></Dusk>
 *
 * Four colours do it all: the night above, the light at the horizon, an accent between them and a
 * deep tone that pools in the opposite corner. A WebGL shader draws an elliptical light field from
 * a source just below the bottom edge, blends the ramp in linear light so the falloff stays smooth,
 * and roughens its edge with slow low-frequency noise for a velvet look. The light breathes, drifts
 * along the horizon, and leans towards a mouse or pen. Dithering keeps the dark end free of bands.
 *
 * Rendering, visibility and reduced motion are handled by lib/shader-field. Before WebGL starts,
 * and without it, a CSS gradient of the same colours shows, so text always has a background.
 */

/** `[night, light, accent, depth]`. */
export type DuskColors = [string, string, string, string];

export const DUSK_PRESETS = {
  iris: ["#090913", "#dde4f4", "#7c6eb9", "#2a426e"],
  orchid: ["#0d0715", "#d7b8a6", "#c64b9e", "#4f6a7f"],
  lagoon: ["#060b0f", "#bbeaf4", "#2b8a84", "#243c78"],
  graphite: ["#07080a", "#e5e4df", "#8e8b86", "#3a4654"],
  garnet: ["#09070a", "#cfa06a", "#9b2e4b", "#3e254d"],
  ember: ["#08080a", "#f4d5a6", "#d6662e", "#212d53"],
  sage: ["#090d0e", "#e8d5b7", "#5b8a84", "#273852"],
  copper: ["#0c0807", "#eed4bb", "#b5633b", "#482b25"],
  rose: ["#0d080c", "#f1d5d4", "#b55c72", "#493147"],
  jade: ["#070d0d", "#d4e9e0", "#2e7d6a", "#17364a"],
} satisfies Record<string, DuskColors>;

export type DuskPreset = keyof typeof DUSK_PRESETS;

export type DuskProps = Omit<JSX.HTMLAttributes<HTMLDivElement>, "color"> & {
  /** One of the built-in palettes. Default `"iris"`. */
  preset?: DuskPreset;
  /** Your own `[night, light, accent, depth]`; overrides `preset`. Theme variables work. */
  colors?: DuskColors;
  /** Where the light rises along the bottom edge, 0 (left) to 1 (right). Default 0.12. */
  origin?: number;
  /** How far the light climbs, as a share of the height. Default 1. */
  reach?: number;
  /** Let the light lean towards a mouse or pen. Default true. */
  interactive?: boolean;
  /** Clock multiplier; 0 holds a still frame. Default 0.5. */
  speed?: number;
  /** Opacity of the grain overlay, 0 to 1. Default 0.1; 0 turns it off. */
  grain?: number;
  /** Stop the motion and hold the current frame. */
  paused?: boolean;
};

const fallback = ([night, light, accent, depth]: string[], origin: number) =>
  `radial-gradient(ellipse 120% 85% at ${origin * 100}% 108%, ${light} 0%, ${accent} 38%, color-mix(in oklab, ${depth} 60%, ${night}) 66%, ${night} 100%)`;

const FRAGMENT = `
precision highp float;

uniform vec2 uResolution;
uniform float uTime;
uniform vec2 uPointer;
uniform vec3 uColors[4];
uniform float uOrigin;
uniform float uReach;

float hash21(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x), mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x), u.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = p * 2.03 + vec2(1.7, 9.2);
    a *= 0.5;
  }
  return v;
}

vec3 toLinear(vec3 c) { return pow(c, vec3(2.2)); }
vec3 toSrgb(vec3 c) { return pow(max(c, 0.0), vec3(1.0 / 2.2)); }

// Ramp through night → depth → accent → light, eased at every stop.
vec3 ramp(float f, vec3 night, vec3 depth, vec3 accent, vec3 light) {
  vec3 c = mix(night, depth, smoothstep(0.0, 0.38, f));
  c = mix(c, accent, smoothstep(0.3, 0.68, f));
  return mix(c, light, smoothstep(0.6, 1.0, f));
}

void main() {
  vec2 p = gl_FragCoord.xy / uResolution;
  float aspect = uResolution.x / uResolution.y;
  float t = uTime;

  vec3 night = toLinear(uColors[0]);
  vec3 light = toLinear(uColors[1]);
  vec3 accent = toLinear(uColors[2]);
  vec3 depth = toLinear(uColors[3]);

  // The source sits just below the bottom edge; it drifts along the horizon and leans to the pointer.
  vec2 source = vec2(uOrigin + 0.035 * sin(t * 0.21) + (uPointer.x - 0.5) * 0.14, -0.14);
  float reach = uReach * (1.0 + 0.045 * sin(t * 0.37 + 1.3)) * (1.0 + (uPointer.y - 0.5) * 0.08);

  // Elliptical distance: the light spreads wider than it climbs, more so on wide panels.
  vec2 q = (p - source) * vec2(aspect / (1.25 + 0.35 * aspect), 1.0);
  float d = length(q) / reach;

  // Velvet edge: slow, low-frequency noise pushes the falloff in and out.
  d += (fbm(p * vec2(2.2 * aspect, 2.2) + vec2(0.0, t * 0.04)) - 0.5) * 0.16;

  float f = clamp(1.0 - d, 0.0, 1.0);
  f = f * f * (3.0 - 2.0 * f);
  vec3 color = ramp(f, night, depth, accent, light);

  // The deep tone pools in the far bottom corner, lifted a little towards the accent.
  float far = 1.0 - smoothstep(0.0, 0.95, length((p - vec2(1.0 - source.x * 0.2, -0.08)) * vec2(aspect * 0.8, 1.15)));
  color = mix(color, mix(depth, accent, 0.25), far * 0.7 * (1.0 - f));

  color = toSrgb(color);
  // Dither: dark gradients band easily in 8 bits.
  color += (hash21(gl_FragCoord.xy + fract(t) * 61.0) - 0.5) / 255.0 * 1.5;
  gl_FragColor = vec4(clamp(color, 0.0, 1.0), 1.0);
}
`;

export function Dusk(props: DuskProps) {
  const rest = omit(
    props,
    "preset",
    "colors",
    "origin",
    "reach",
    "interactive",
    "speed",
    "grain",
    "paused",
    "class",
    "style",
    "children",
  );
  const palette = (): string[] => props.colors ?? DUSK_PRESETS[props.preset ?? "iris"];
  const origin = () => Math.min(Math.max(props.origin ?? 0.12, 0), 1);
  let root!: HTMLDivElement;
  let canvas!: HTMLCanvasElement;
  let field: ShaderField | undefined;
  let uniforms: Record<string, number | number[]> = {};

  const refresh = () => {
    if (!root?.isConnected) return;
    uniforms = {
      uColors: resolveColors(root, palette()),
      uOrigin: origin(),
      uReach: Math.max(props.reach ?? 1, 0.1),
    };
    field?.invalidate();
  };

  createEffect(
    () => [palette().join("|"), props.origin, props.reach, props.speed, props.paused] as const,
    () => refresh(),
  );

  onSettled(() => {
    refresh();
    field = mountShaderField({
      canvas,
      host: root,
      fragment: FRAGMENT,
      uniforms: () => uniforms,
      speed: () => Math.max(props.speed ?? 0.5, 0),
      paused: () => !!props.paused,
      pointer: () => props.interactive ?? true,
    });
    const stopTheme = onThemeChange(refresh);
    return () => {
      stopTheme();
      field?.dispose();
      field = undefined;
    };
  });

  return (
    <div
      ref={root}
      data-slot="dusk"
      class={cn("relative isolate overflow-hidden", props.class)}
      style={{ background: fallback(palette(), origin()), ...(typeof props.style === "object" ? props.style : {}) }}
      {...rest}
    >
      <canvas
        ref={canvas}
        aria-hidden="true"
        data-slot="dusk-canvas"
        class="pointer-events-none absolute inset-0 z-0 size-full opacity-0 transition-opacity duration-700 data-ready:opacity-100"
      />
      <div
        aria-hidden="true"
        data-slot="dusk-grain"
        class="pointer-events-none absolute inset-0 z-0 mix-blend-overlay"
        style={{ "background-image": GRAIN_TILE, opacity: props.grain ?? 0.1 }}
      />
      <div class="relative z-1 h-full">{props.children}</div>
    </div>
  );
}
