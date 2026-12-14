import type { JSX } from "@solidjs/web";
import { createEffect, createSignal, omit, onSettled } from "solid-js";
import { GRAIN_TILE, mountShaderField, onThemeChange, resolveColors, type ShaderField } from "../lib/shader-field";
import { cn } from "../lib/utils";

/*
 * FlutedGlass: a drifting four-colour mesh seen through reeded glass, with chromatic refraction,
 * specular flute highlights and subtle pointer ripples.
 *
 *   <FlutedGlass preset="sky" class="min-h-[36rem]"><Hero /></FlutedGlass>
 *
 * Each built-in preset carries both a light and dark palette so the glass adapts when the theme
 * flips. Pass `colors` for a fixed four-colour palette (CSS variables work too). Choose `"bars"`
 * for architectural vertical or angled flutes, or `"waves"` for undulating frosted glass ribs.
 *
 * Rendering, visibility and reduced motion are handled by lib/shader-field. Before WebGL starts,
 * and without it, a CSS gradient of the same colours shows, so text always has a background.
 */

/** `[base, mist, accent, deep]`. */
export type FlutedGlassColors = [string, string, string, string];

export type FlutedGlassThemePalette = {
  light: FlutedGlassColors;
  dark: FlutedGlassColors;
};

export const FLUTED_GLASS_PRESETS = {
  sky: {
    light: ["#f3f6f9", "#a9daf7", "#80c5ef", "#4f9fd3"],
    dark: ["#0b1620", "#102233", "#2f6a92", "#80c5ef"],
  },
  frost: {
    light: ["#f7f7f5", "#e6e8ec", "#c8d0dc", "#8a96a8"],
    dark: ["#0b0c0e", "#16191f", "#2d3542", "#94a3b8"],
  },
  amber: {
    light: ["#faf6f0", "#f6dec2", "#e6a96b", "#b86b35"],
    dark: ["#140e0a", "#291b12", "#6b3b1e", "#e6a96b"],
  },
  sage: {
    light: ["#f3f7f5", "#d4ebe2", "#7fc4ae", "#3a8370"],
    dark: ["#0a1412", "#132622", "#26594d", "#7fc4ae"],
  },
  violet: {
    light: ["#f6f4fa", "#e3daf5", "#b09be8", "#6d55b8"],
    dark: ["#0e0b18", "#1c1630", "#44327a", "#b09be8"],
  },
} satisfies Record<string, FlutedGlassThemePalette>;

export type FlutedGlassPreset = keyof typeof FLUTED_GLASS_PRESETS;
export type FlutedGlassShape = "bars" | "waves";

export type FlutedGlassProps = Omit<JSX.HTMLAttributes<HTMLDivElement>, "color"> & {
  /** One of the built-in light/dark palettes. Default `"sky"`. */
  preset?: FlutedGlassPreset;
  /** Your own `[base, mist, accent, deep]`; overrides `preset`. Theme variables work. */
  colors?: FlutedGlassColors;
  /** Glass rib profile: `"bars"` for straight flutes, `"waves"` for undulating ribs. Default `"bars"`. */
  shape?: FlutedGlassShape;
  /** Angle of the flutes in degrees. Default 0. */
  angle?: number;
  /** Number of flutes across the width. Default 16. */
  flutes?: number;
  /** Lens refraction strength across each flute. Default 1. */
  refraction?: number;
  /** Subtle RGB chromatic split at the flute edges. Default 0.25. */
  aberration?: number;
  /** Specular highlight along each flute ridge, 0 to 1. Default 0.24. */
  highlight?: number;
  /** Ripple the glass subtly around a mouse or pen. Default true. */
  interactive?: boolean;
  /** Clock multiplier; 0 holds a still frame. Default 0.45. */
  speed?: number;
  /** Opacity of the grain overlay, 0 to 1. Default 0.12; 0 turns it off. */
  grain?: number;
  /** Stop the motion and hold the current frame. */
  paused?: boolean;
};

function isDarkMode(el?: HTMLElement): boolean {
  if (typeof document === "undefined") return false;
  if (el?.closest(".dark")) return true;
  if (el?.closest(".light")) return false;
  const root = document.documentElement;
  if (root.classList.contains("dark") || root.dataset.theme === "dark") return true;
  if (root.classList.contains("light") || root.dataset.theme === "light") return false;
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false;
}

const fallback = ([base, mist, accent, deep]: string[]) =>
  `radial-gradient(ellipse 90% 80% at 24% 30%, ${mist} 0%, transparent 65%), radial-gradient(ellipse 85% 75% at 78% 72%, ${accent} 0%, transparent 62%), radial-gradient(ellipse 70% 70% at 62% 20%, ${deep} 0%, transparent 60%), ${base}`;

const FRAGMENT = `
precision highp float;

uniform vec2 uResolution;
uniform float uTime;
uniform vec2 uPointer;
uniform vec3 uColors[4];
uniform float uShape;
uniform float uAngle;
uniform float uFlutes;
uniform float uRefraction;
uniform float uAberration;
uniform float uHighlight;
uniform float uInteractive;

float hash21(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

vec3 toLinear(vec3 c) { return pow(max(c, 0.0), vec3(2.2)); }
vec3 toSrgb(vec3 c) { return pow(max(c, 0.0), vec3(1.0 / 2.2)); }

mat2 rot(float a) {
  float s = sin(a);
  float c = cos(a);
  return mat2(c, -s, s, c);
}

// Four drifting anchors blended in linear light with a gentle central swirl.
vec3 meshField(vec2 uv, float t, vec3 c0, vec3 c1, vec3 c2, vec3 c3) {
  float r2 = dot(uv, uv);
  vec2 q = rot(0.32 * exp(-r2 * 1.15) * (0.85 + 0.15 * sin(t * 0.45))) * uv;

  vec2 p0 = vec2(-0.42 + 0.18 * sin(t * 0.41 + 0.5),  0.34 + 0.16 * cos(t * 0.37));
  vec2 p1 = vec2( 0.44 + 0.16 * cos(t * 0.35 + 1.4),  0.26 + 0.18 * sin(t * 0.43 + 0.8));
  vec2 p2 = vec2(-0.28 + 0.20 * cos(t * 0.47 + 2.3), -0.36 + 0.15 * sin(t * 0.33 + 1.9));
  vec2 p3 = vec2( 0.36 + 0.17 * sin(t * 0.39 + 3.1), -0.30 + 0.19 * cos(t * 0.45 + 2.7));

  float w0 = exp(-dot(q - p0, q - p0) * 2.15);
  float w1 = exp(-dot(q - p1, q - p1) * 1.95);
  float w2 = exp(-dot(q - p2, q - p2) * 2.05);
  float w3 = exp(-dot(q - p3, q - p3) * 1.85);
  float total = w0 + w1 + w2 + w3 + 0.18;

  return (c0 * (w0 + 0.18) + c1 * w1 + c2 * w2 + c3 * w3) / total;
}

void main() {
  vec2 p = gl_FragCoord.xy / uResolution;
  float aspect = uResolution.x / uResolution.y;
  vec2 uv = (p - 0.5) * vec2(aspect, 1.0);
  float t = uTime;

  vec3 c0 = toLinear(uColors[0]);
  vec3 c1 = toLinear(uColors[1]);
  vec3 c2 = toLinear(uColors[2]);
  vec3 c3 = toLinear(uColors[3]);

  // Rotate into flute space.
  mat2 R = rot(uAngle);
  mat2 invR = rot(-uAngle);
  vec2 fuv = R * uv;

  // Bars or softly undulating waves.
  float waveWarp = uShape > 0.5 ? sin(fuv.y * 4.8 + t * 0.55) * 0.42 : 0.0;
  float phase = fuv.x * (uFlutes / max(aspect, 0.5)) + waveWarp + t * 0.05;
  float cell = fract(phase) * 2.0 - 1.0;

  // Cylindrical lens normal across each glass rib.
  float lens = sin(cell * 3.14159265) * 0.5;
  vec2 fluteOffset = invR * vec2(lens * 0.055 * uRefraction, 0.0);

  // Subtle concentric ripple around the pointer (disabled when interactive is false).
  vec2 ptrDelta = (p - uPointer) * vec2(aspect, 1.0);
  float ptrDist = length(ptrDelta);
  float ptrEnv = exp(-ptrDist * 4.8) * uInteractive;
  float ripple = sin(ptrDist * 28.0 - t * 3.4) * ptrEnv;
  vec2 ptrDir = ptrDelta / (ptrDist + 0.001);
  vec2 rippleOffset = ptrDir * ripple * 0.024;

  vec2 disp = fluteOffset + rippleOffset;
  float ca = (0.012 + 0.016 * ptrEnv) * uAberration;
  vec2 caDir = invR * vec2(ca, 0.0) + ptrDir * ca * 0.5 * ptrEnv;

  vec3 color;
  color.r = meshField(uv + disp + caDir, t, c0, c1, c2, c3).r;
  color.g = meshField(uv + disp,         t, c0, c1, c2, c3).g;
  color.b = meshField(uv + disp - caDir, t, c0, c1, c2, c3).b;

  // Specular ridge catchlight and subtle flute-trough depth.
  float ridge = pow(max(0.0, 1.0 - abs(cell - 0.22) * 1.7), 3.2);
  float trough = pow(abs(cell), 3.5);
  float luma = dot(color, vec3(0.2126, 0.7152, 0.0722));
  vec3 sheen = mix(vec3(0.75, 0.85, 1.0), vec3(1.0), 0.65);
  color += sheen * ridge * uHighlight * (0.28 + 0.45 * (1.0 - luma));
  color *= 1.0 - trough * 0.075 * uRefraction;

  color = toSrgb(color);
  // Subtle 8-bit dither to prevent banding on dark palettes.
  color += (hash21(gl_FragCoord.xy + fract(t) * 61.0) - 0.5) / 255.0 * 1.5;
  gl_FragColor = vec4(clamp(color, 0.0, 1.0), 1.0);
}
`;

export function FlutedGlass(props: FlutedGlassProps) {
  const rest = omit(
    props,
    "preset",
    "colors",
    "shape",
    "angle",
    "flutes",
    "refraction",
    "aberration",
    "highlight",
    "interactive",
    "speed",
    "grain",
    "paused",
    "class",
    "style",
    "children",
  );
  const [dark, setDark] = createSignal(false);
  const palette = (): string[] => {
    if (props.colors) return props.colors;
    const pair = FLUTED_GLASS_PRESETS[props.preset ?? "sky"];
    return dark() ? pair.dark : pair.light;
  };
  let root!: HTMLDivElement;
  let canvas!: HTMLCanvasElement;
  let field: ShaderField | undefined;
  let uniforms: Record<string, number | number[]> = {};

  const refresh = () => {
    if (!root?.isConnected) return;
    const nextDark = isDarkMode(root);
    setDark(nextDark);
    const active = props.colors ?? FLUTED_GLASS_PRESETS[props.preset ?? "sky"][nextDark ? "dark" : "light"];
    uniforms = {
      uColors: resolveColors(root, active),
      uShape: props.shape === "waves" ? 1 : 0,
      uAngle: ((props.angle ?? 0) * Math.PI) / 180,
      uFlutes: Math.max(props.flutes ?? 16, 2),
      uRefraction: Math.max(props.refraction ?? 1, 0),
      uAberration: Math.max(props.aberration ?? 0.25, 0),
      uHighlight: Math.min(Math.max(props.highlight ?? 0.24, 0), 1),
      uInteractive: (props.interactive ?? true) ? 1 : 0,
    };
    field?.invalidate();
  };

  createEffect(
    () =>
      [
        palette().join("|"),
        props.shape,
        props.angle,
        props.flutes,
        props.refraction,
        props.aberration,
        props.highlight,
        props.interactive,
        props.speed,
        props.paused,
      ] as const,
    () => refresh(),
  );

  onSettled(() => {
    refresh();
    field = mountShaderField({
      canvas,
      host: root,
      fragment: FRAGMENT,
      uniforms: () => uniforms,
      speed: () => Math.max(props.speed ?? 0.45, 0),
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
      data-slot="fluted-glass"
      class={cn("relative isolate overflow-hidden", props.class)}
      style={{ background: fallback(palette()), ...(typeof props.style === "object" ? props.style : {}) }}
      {...rest}
    >
      <canvas
        ref={canvas}
        aria-hidden="true"
        data-slot="fluted-glass-canvas"
        class="pointer-events-none absolute inset-0 z-0 size-full opacity-0 transition-opacity duration-700 data-ready:opacity-100"
      />
      <div
        aria-hidden="true"
        data-slot="fluted-glass-grain"
        class="pointer-events-none absolute inset-0 z-0 mix-blend-overlay"
        style={{ "background-image": GRAIN_TILE, opacity: props.grain ?? 0.12 }}
      />
      <div class="relative z-1 h-full">{props.children}</div>
    </div>
  );
}
