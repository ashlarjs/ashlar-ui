import type { JSX } from "@solidjs/web";
import { createEffect, omit, onSettled } from "solid-js";
import { GRAIN_TILE, mountShaderField, onThemeChange, resolveColors, type ShaderField } from "../lib/shader-field";
import { cn } from "../lib/utils";

/*
 * Halo: a field of colour that swirls into a wide arc of light, with a fine grain over it.
 *
 *   <Halo class="min-h-[32rem] rounded-3xl"><Hero /></Halo>
 *
 * A WebGL mesh gradient: up to six colour points drift on slow loops and blend by inverse
 * distance; a sine warp and a swirl that grows towards the edges bend the light into an arc. The
 * blend and warp are ported from Paper Shaders' mesh gradient (Apache-2.0, THIRD_PARTY_NOTICES.md).
 * On top of it, Halo's own parts:
 *   - the swirl breathes, so the arc slowly winds tighter and lets go;
 *   - its centre leans towards a mouse or pen over the panel, eased;
 *   - the brightest band carries a faint iridescent fringe.
 *
 * Rendering, visibility and reduced motion are handled by lib/shader-field. Before WebGL starts,
 * and without it, a CSS gradient of the same colours shows, so text always has a background.
 */

export type HaloProps = Omit<JSX.HTMLAttributes<HTMLDivElement>, "color"> & {
  /**
   * Two to six CSS colours, darkest first. Defaults to a ramp built from `color`. Theme variables
   * (`var(--chart-1)`) and `color-mix()` work.
   */
  colors?: string[];
  /** Builds the default ramp, from near black through this colour to near white. Default `var(--chart-1)`. */
  color?: string;
  /** How far the field warps, 0 to 1. Default 0.7. */
  distortion?: number;
  /** How hard the field twists into an arc, 0 to 1. Default 0.4. */
  swirl?: number;
  /** Strength of the fringe on the brightest band, 0 to 1. Default 0.35; 0 turns it off. */
  iridescence?: number;
  /** Let the arc lean towards a mouse or pen. Default true. */
  interactive?: boolean;
  /** Clock multiplier; 0 holds a still frame. Default 0.6. */
  speed?: number;
  /** Opacity of the grain overlay, 0 to 1. Default 0.12; 0 turns it off. */
  grain?: number;
  /** Stop the motion and hold the current frame. */
  paused?: boolean;
};

const MAX_COLORS = 6;

const rampFor = (c: string) => [
  `color-mix(in oklab, ${c} 18%, black)`,
  `color-mix(in oklab, ${c} 78%, black)`,
  c,
  `color-mix(in oklab, ${c} 62%, white)`,
  `color-mix(in oklab, ${c} 22%, white)`,
];

// The CSS stand-in: roughly where the shader's light sits.
const fallback = (colors: string[]) =>
  `radial-gradient(ellipse 80% 80% at 70% 30%, ${colors[colors.length - 2] ?? colors[0]} 0%, ${colors[1] ?? colors[0]} 44%, ${colors[0]} 100%)`;

const FRAGMENT = `
precision highp float;

uniform vec2 uResolution;
uniform float uTime;
uniform vec2 uPointer;
uniform vec3 uColors[${MAX_COLORS}];
uniform float uCount;
uniform float uDistortion;
uniform float uSwirl;
uniform float uIridescence;

vec2 rotate(vec2 uv, float th) {
  return mat2(cos(th), sin(th), -sin(th), cos(th)) * uv;
}

float hash21(vec2 p) {
  p = fract(p * vec2(0.3183099, 0.3678794)) + 0.1;
  p += dot(p, p + 19.19);
  return fract(p.x * p.y);
}

float valueNoise(vec2 st) {
  vec2 i = floor(st);
  vec2 f = fract(st);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x), mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x), u.y);
}

// Each colour point loops on its own Lissajous path.
vec2 pointAt(float i, float t) {
  float a = i * 0.53 + 0.2;
  float b = 0.45 + fract(i * 0.41) * 0.8;
  float c = 0.7 + fract(i * 0.29 + 0.3) * 0.9;
  return 0.5 + 0.5 * vec2(sin(t * b + a), cos(t * c + a * 1.5));
}

void main() {
  float side = min(uResolution.x, uResolution.y);
  // The shorter side spans 0..1, centred: the pattern keeps its shape at any aspect ratio.
  vec2 uv = (gl_FragCoord.xy - 0.5 * uResolution) / side + 0.5;
  vec2 pointer = (uPointer * uResolution - 0.5 * uResolution) / side + 0.5;
  vec2 focus = mix(vec2(0.5), pointer, 0.22);

  float t = 0.5 * (uTime + 37.0);
  float dither = 0.02 * (valueNoise(uv * 1000.0) - 0.5);

  // Warp: strongest at the focus, fading out towards the edges.
  float radius = smoothstep(0.0, 1.0, length(uv - focus));
  float center = 1.0 - radius;
  for (float i = 1.0; i <= 2.0; i++) {
    uv.x += uDistortion * center / i * sin(t + i * 0.4 * smoothstep(0.0, 1.0, uv.y)) * cos(0.2 * t + i * 2.4 * smoothstep(0.0, 1.0, uv.y));
    uv.y += uDistortion * center / i * cos(t + i * 2.0 * smoothstep(0.0, 1.0, uv.x));
  }

  // Swirl, breathing: the arc winds tighter and lets go on a slow loop.
  float swirl = uSwirl * (1.0 + 0.35 * sin(t * 0.37));
  vec2 twisted = rotate(uv - focus, -3.0 * swirl * radius) + focus;

  vec3 color = vec3(0.0);
  float total = 0.0;
  for (int i = 0; i < ${MAX_COLORS}; i++) {
    if (float(i) >= uCount) break;
    float d = pow(length(twisted - pointAt(float(i), t) - dither), 3.5);
    float w = 1.0 / (d + 1e-3);
    color += uColors[i] * w;
    total += w;
  }
  color /= max(total, 1e-4);

  // Iridescent fringe: on the shoulders of the brightest band, a slow cosine hue drift.
  float lum = dot(color, vec3(0.2126, 0.7152, 0.0722));
  float shoulder = smoothstep(0.45, 0.75, lum) * (1.0 - smoothstep(0.82, 0.98, lum));
  vec3 hue = 0.5 + 0.5 * cos(6.28318 * (lum * 1.6 + 0.04 * t + vec3(0.0, 0.33, 0.67)));
  color += (hue - 0.5) * shoulder * uIridescence * 0.22;

  gl_FragColor = vec4(clamp(color, 0.0, 1.0), 1.0);
}
`;

export function Halo(props: HaloProps) {
  const rest = omit(
    props,
    "colors",
    "color",
    "distortion",
    "swirl",
    "iridescence",
    "interactive",
    "speed",
    "grain",
    "paused",
    "class",
    "style",
    "children",
  );
  const palette = () =>
    (props.colors?.length ? props.colors : rampFor(props.color ?? "var(--chart-1)")).slice(0, MAX_COLORS);
  const clamp01 = (v: number) => Math.min(Math.max(v, 0), 1);
  let root!: HTMLDivElement;
  let canvas!: HTMLCanvasElement;
  let field: ShaderField | undefined;
  let uniforms: Record<string, number | number[]> = {};

  const refresh = () => {
    if (!root?.isConnected) return;
    const list = palette();
    uniforms = {
      uColors: [...resolveColors(root, list), ...Array<number>((MAX_COLORS - list.length) * 3).fill(0)],
      uCount: list.length,
      uDistortion: clamp01(props.distortion ?? 0.7),
      uSwirl: clamp01(props.swirl ?? 0.4),
      uIridescence: clamp01(props.iridescence ?? 0.35),
    };
    field?.invalidate();
  };

  createEffect(
    () => [palette().join("|"), props.distortion, props.swirl, props.iridescence, props.speed, props.paused] as const,
    () => refresh(),
  );

  onSettled(() => {
    refresh();
    field = mountShaderField({
      canvas,
      host: root,
      fragment: FRAGMENT,
      uniforms: () => uniforms,
      speed: () => Math.max(props.speed ?? 0.6, 0),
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
      data-slot="halo"
      class={cn("relative isolate overflow-hidden", props.class)}
      style={{ background: fallback(palette()), ...(typeof props.style === "object" ? props.style : {}) }}
      {...rest}
    >
      <canvas
        ref={canvas}
        aria-hidden="true"
        data-slot="halo-canvas"
        class="pointer-events-none absolute inset-0 z-0 size-full opacity-0 transition-opacity duration-700 data-ready:opacity-100"
      />
      <div
        aria-hidden="true"
        data-slot="halo-grain"
        class="pointer-events-none absolute inset-0 z-0 mix-blend-overlay"
        style={{ "background-image": GRAIN_TILE, opacity: props.grain ?? 0.12 }}
      />
      <div class="relative z-1 h-full">{props.children}</div>
    </div>
  );
}
