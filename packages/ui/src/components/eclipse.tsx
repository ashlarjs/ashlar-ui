import type { JSX } from "@solidjs/web";
import { createEffect, createSignal, omit, onSettled, untrack } from "solid-js";
import { GRAIN_TILE, mountShaderField, onThemeChange, resolveColors, type ShaderField } from "../lib/shader-field";
import { cn } from "../lib/utils";

/*
 * Eclipse: atmospheric orbital shader fields over a grainy cosmic sky.
 *
 *   <Eclipse preset="solar" shape="horizon" class="min-h-[36rem]"><Hero /></Eclipse>
 *
 * Five selectable patterns capture distinct orbital compositions:
 * - "horizon": deep starry sky with a peach horizon mist hooking into a cyan-and-amber C-curve cavity
 * - "ribbon":  sweeping diagonal S-curve plasma spine splitting cool sapphire and warm rose light
 * - "dome":    luminous planetary sphere in the lower-left edged by a wide vermilion corona
 * - "dune":    starry indigo sky over a luminous wavy ridge with fine parallel ripple striations
 * - "wash":    calm atmospheric twilight gradient blooming softly from the lower-left
 *
 * Adaptive contrast: the container measures the resolved void colour's relative luminance and sets
 * high-contrast `--foreground` / `--muted-foreground` tokens plus a matching readability scrim so
 * overlaid copy remains WCAG-legible across bright limbs and custom palettes.
 */

/** `[void, core, flare, atmosphere]`. */
export type EclipseColors = [string, string, string, string];

export const ECLIPSE_PRESETS = {
  solar: ["#070812", "#ffe5c8", "#ff6b3d", "#2e54c8"],
  lunar: ["#070712", "#e4e6ff", "#6b6af6", "#2b2678"],
  nebula: ["#070810", "#fde2f0", "#e86fa8", "#2b46b8"],
  flare: ["#0a0c24", "#dce3ff", "#f24b2e", "#3b48a8"],
} satisfies Record<string, EclipseColors>;

export type EclipsePreset = keyof typeof ECLIPSE_PRESETS;
export type EclipseShape = "horizon" | "ribbon" | "dome" | "dune" | "wash";

const SHAPE_INDEX: Record<EclipseShape, number> = {
  horizon: 0,
  ribbon: 1,
  dome: 2,
  dune: 3,
  wash: 4,
};

export type EclipseProps = Omit<JSX.HTMLAttributes<HTMLDivElement>, "color"> & {
  /** One of the built-in orbital palettes. Default `"solar"`. */
  preset?: EclipsePreset;
  /** Your own `[void, core, flare, atmosphere]`; overrides `preset`. Theme variables work. */
  colors?: EclipseColors;
  /** Visual pattern of the shader field. Default `"horizon"`. */
  shape?: EclipseShape;
  /** Let the composition lean gently towards a mouse or pen. Default true. */
  interactive?: boolean;
  /** Most device pixels the shader draws. Default 1.2M, which goes soft on a full-screen field on a
   * wide display; around 4M keeps it crisp there at more GPU cost. */
  maxPixels?: number;
  /** Clock multiplier; 0 holds a still frame. Default 0.45. */
  speed?: number;
  /** Opacity of the analog grain overlay, 0 to 1. Default 0.18; 0 turns it off. */
  grain?: number;
  /** Intensity of subtle background star dust, 0 to 1. Default 0.5. */
  stars?: number;
  /** Strength of the readability scrim under content, 0 to 1. Default 0.62; 0 turns it off. */
  scrim?: number;
  /** Stop the motion and hold the current frame. */
  paused?: boolean;
};

const fallback = ([voidCol, core, flare, atmo]: string[], shape: EclipseShape) => {
  switch (shape) {
    case "ribbon":
      return `linear-gradient(135deg, ${voidCol} 8%, ${atmo} 38%, ${core} 54%, ${flare} 68%, ${voidCol} 96%)`;
    case "dome":
      return `radial-gradient(circle at 18% 108%, ${voidCol} 0%, ${atmo} 42%, ${core} 56%, ${flare} 66%, ${voidCol} 88%)`;
    case "dune":
      return `linear-gradient(180deg, ${voidCol} 0%, ${atmo} 48%, ${core} 62%, ${atmo} 74%, ${voidCol} 100%)`;
    case "wash":
      return `radial-gradient(ellipse 95% 85% at 12% 100%, ${core} 0%, ${atmo} 45%, ${voidCol} 88%)`;
    default:
      return `radial-gradient(ellipse 85% 70% at 74% 72%, ${voidCol} 0%, ${voidCol} 32%, ${flare} 42%, ${core} 48%, ${atmo} 72%, ${voidCol} 100%)`;
  }
};

/** Relative luminance of an sRGB `[r, g, b]` triple in 0..1. */
function relativeLuminance(r: number, g: number, b: number) {
  const lin = (v: number) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

const FRAGMENT = `
precision highp float;

uniform vec2 uResolution;
uniform float uTime;
uniform vec2 uPointer;
uniform vec3 uColors[4];
uniform float uShape;
uniform float uStars;

float hash21(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
    mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = p * 2.02 + vec2(3.1, 7.4);
    a *= 0.5;
  }
  return v;
}

float smax(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
  return mix(a, b, h) + k * h * (1.0 - h);
}

vec3 toLinear(vec3 c) { return pow(max(c, 0.0), vec3(2.2)); }
vec3 toSrgb(vec3 c) { return pow(max(c, 0.0), vec3(1.0 / 2.2)); }

void main() {
  vec2 uv = gl_FragCoord.xy / uResolution.xy;
  float aspect = uResolution.x / max(uResolution.y, 1.0);
  vec2 p = (uv - 0.5) * vec2(aspect, 1.0);

  vec2 ptr = (uPointer - 0.5) * 0.12;
  float t = uTime * 0.24;
  float n = fbm(p * 1.45 + vec2(t * 0.32, -t * 0.2));
  float n2 = fbm(p * 2.9 - vec2(t * 0.18, t * 0.26));
  float warp = (n - 0.5) * 0.12 + (n2 - 0.5) * 0.035;

  vec3 cVoid = toLinear(uColors[0]);
  vec3 cCore = toLinear(uColors[1]);
  vec3 cFlare = toLinear(uColors[2]);
  vec3 cAtmo = toLinear(uColors[3]);

  vec3 col = cVoid;
  float occludeStars = 0.0;

  if (uShape < 0.5) {
    // 0: HORIZON — starry indigo sky, peach horizon mist hooking into an open C-curve cavity
    // with electric cyan/violet outer sweep and incandescent white-to-amber inner limb.
    vec2 q = uv + vec2(-ptr.x * 0.22, ptr.y * 0.16);
    float sx = min(aspect, 1.42);
    vec2 r = (q - vec2(0.41 + 0.018 * cos(t * 0.55), 0.44 + 0.012 * sin(t * 0.65))) * vec2(sx, 1.0);

    // Upper horizontal horizon edge + lower-left diagonal sweeping edge joined by smax.
    float dTop = r.y + 0.022 * r.x * r.x - 0.012 * r.x + warp * 0.18;
    vec2 nDiag = normalize(vec2(-0.62, -0.78));
    float dDiag = dot(r - vec2(0.0, -0.045), nDiag) + 0.075 * max(r.x, 0.0) * max(r.x, 0.0) + warp * 0.15;
    float d = smax(dTop, dDiag, 0.17);

    // 1 = upper horizontal horizon, 0.5 = tight C-bend nose, 0 = lower-right sweeping arm.
    float armBlend = smoothstep(-0.2, 0.2, dTop - dDiag);
    float bendBoost = exp(-pow(armBlend - 0.46, 2.0) * 9.0);
    float lowerArm = 1.0 - smoothstep(0.22, 0.68, armBlend);
    float armTaper = 1.0 - smoothstep(0.28, 0.96, max(r.x, 0.0) * (1.0 - armBlend * 0.8));

    // Upper violet-indigo starry sky.
    float skyLift = smoothstep(1.02, 0.36, q.y);
    col = mix(cVoid, cAtmo * 0.68, clamp(skyLift * (0.68 + 0.32 * n), 0.0, 1.0));

    // Peach-pink atmospheric mist hugging the horizontal upper horizon.
    float hMist = exp(-max(dTop, 0.0) * 6.2) * smoothstep(-0.04, 0.05, dTop);
    float hSpan = exp(-pow((r.x - 0.14) * 1.25, 2.0));
    vec3 cPeach = mix(cCore, cFlare, 0.44);
    col += cPeach * hMist * (0.28 + 0.58 * hSpan);

    // Outer-left wide sweep: electric cyan close to the rim, luminous periwinkle-indigo beyond.
    // Confined below the horizon line so it wraps the C-curve cleanly without bleeding upward.
    vec3 cCyan = mix(cAtmo, cCore * vec3(0.42, 1.08, 1.25), 0.52);
    float belowHorizon = smoothstep(0.08, -0.04, dTop);
    float outerZone = smoothstep(-0.01, 0.04, d) * (1.0 - smoothstep(0.22, 0.72, armBlend)) * belowHorizon;
    float cyanBand = exp(-pow((max(d, 0.0) - 0.036) * 12.5, 2.0)) * outerZone;
    float indigoSweep = exp(-pow((max(d, 0.0) - 0.14) * 5.0, 2.0)) * outerZone;
    float leftFade = 1.0 - smoothstep(0.28, 0.88, -r.x - r.y * 0.35);
    col += cCyan * cyanBand * 1.05 * (0.35 + 0.65 * armTaper);
    col += mix(cAtmo, cCore, 0.28) * indigoSweep * 0.85 * (0.35 + 0.65 * leftFade);

    // Sharp incandescent ridge: white-gold at the hook, fiery amber sweeping down-right.
    float ridgeTight = exp(-pow(abs(d) * 32.0, 1.25));
    float ridgeGlow = exp(-pow(abs(d) * 12.5, 1.2));
    col += cFlare * ridgeGlow * (0.32 + 1.15 * lowerArm) * (0.28 + 0.72 * armTaper);
    col += cCore * ridgeTight * (0.48 + 1.05 * bendBoost) * (0.32 + 0.68 * armTaper);

    // Deep pitch-black shadow cavity inside the C-curve (lower-right).
    float cavity = smoothstep(0.01, -0.042, d);
    occludeStars = cavity * 0.82;
    float innerBleed = exp(-max(-d, 0.0) * 26.0) * smoothstep(-0.14, 0.0, d);
    vec3 cavityCol = cVoid * 0.52 + cFlare * innerBleed * (0.12 + 0.45 * lowerArm) * armTaper;
    col = mix(col, cavityCol, cavity * 0.97);

  } else if (uShape < 1.5) {
    // 1: RIBBON — diagonal S-curve plasma spine splitting cobalt blue (left) and rose-coral (right).
    vec2 q = p - ptr * 0.5;
    float sCurve = 0.22 * sin(q.x * 2.3 + 0.45 + t * 0.65) - 0.42 * q.x + warp * 0.65;
    float d = q.y - sCurve;

    // Widens into a luminous plume towards the lower-right.
    float plume = smoothstep(-0.55, 0.65, q.x);
    float width = mix(13.0, 6.2, plume);
    float coreBand = exp(-pow(abs(d) * width, 1.25));

    float coolSide = exp(-max(-d, 0.0) * 3.6) * smoothstep(0.12, -0.04, d) * (1.0 - plume * 0.55);
    float upperCool = exp(-max(d, 0.0) * 4.5) * smoothstep(-0.08, 0.08, d) * (0.55 + 0.45 * (1.0 - plume));
    float warmSide = exp(-max(-d, 0.0) * mix(5.5, 2.3, plume)) * smoothstep(0.08, -0.04, d) * (0.2 + 0.95 * plume);

    col = cVoid * 0.72;
    col = mix(col, cAtmo, clamp((coolSide * 0.95 + upperCool * 0.55) * (0.75 + 0.25 * n), 0.0, 1.0));
    col = mix(col, cFlare, clamp(warmSide * 0.92, 0.0, 1.0));
    col += cCore * coreBand * (0.68 + 0.42 * plume);

  } else if (uShape < 2.5) {
    // 2: DOME — luminous cool-blue planetary sphere in the lower-left with a blazing vermilion corona.
    vec2 q = (uv - vec2(0.16, -0.14) - ptr * vec2(0.18, -0.14)) * vec2(min(aspect, 1.38), 1.0);
    float radius = 0.78 + 0.015 * sin(t * 0.8);
    float d = length(q) - radius + warp * 0.22;

    // Upper-right cobalt-indigo sky.
    float skyGrad = smoothstep(0.75, -0.1, d);
    col = mix(cVoid, cAtmo * 0.78, clamp(0.35 + 0.5 * skyGrad * (0.8 + 0.2 * n), 0.0, 1.0));

    // Wide vermilion / red-orange corona band outside the sphere limb.
    float corona = exp(-pow((max(d, 0.0) - 0.085) * 6.0, 2.0)) * smoothstep(-0.03, 0.04, d);
    float coronaTail = exp(-max(d, 0.0) * 3.8) * smoothstep(-0.02, 0.05, d);
    col = mix(col, cFlare, clamp(corona * 0.95 + coronaTail * 0.35, 0.0, 1.0));

    // Luminous planetary dome interior: deep indigo at core, periwinkle-white towards the limb.
    float inside = smoothstep(0.018, -0.025, d);
    occludeStars = inside * 0.92;
    float limbLit = exp(min(d, 0.0) * 3.4);
    float domeCore = exp(min(d, 0.0) * 9.5);
    vec3 domeCol = mix(cVoid * 0.75, cAtmo * 1.15, clamp(limbLit * 0.92, 0.0, 1.0));
    domeCol = mix(domeCol, cCore, clamp(domeCore * 0.85, 0.0, 1.0));
    col = mix(col, domeCol, inside);

    // Crisp incandescent white-peach crest right on the limb.
    float crest = exp(-pow(abs(d) * 24.0, 1.25));
    col += mix(cCore, cFlare, 0.2) * crest * 0.62;

  } else if (uShape < 3.5) {
    // 3: DUNE — starry night sky over a sweeping luminous wave ridge with fine ripple striations.
    vec2 q = uv + vec2(-ptr.x * 0.16, ptr.y * 0.12);
    float ridgeY = 0.37 - 0.11 * sin(q.x * 3.8 + 0.35 + t * 0.45) - 0.09 * (q.x - 0.5) + warp * 0.28;
    float d = q.y - ridgeY;

    // Upper indigo starry sky brightening towards the ridge.
    float upperGlow = exp(-max(d, 0.0) * 3.2) * smoothstep(-0.04, 0.06, d);
    float skyTone = smoothstep(1.0, 0.25, q.y) * (0.65 + 0.35 * n);
    col = mix(cVoid * 0.65, cAtmo * 0.95, clamp(skyTone * 0.72 + upperGlow * 0.55, 0.0, 1.0));

    // Luminous lilac-white wave crest strongest on the left-center.
    float crestBias = 0.62 + 0.55 * smoothstep(0.95, 0.05, q.x);
    float crest = exp(-pow(abs(d) * 13.0, 1.25)) * crestBias;
    col += cCore * crest * 1.05;

    // Fine parallel ripple striations below the ridge fading into deep pitch-black void.
    float below = smoothstep(0.03, -0.03, d);
    occludeStars = below * 0.65;
    float depth = max(-d, 0.0);
    float ripples = 0.5 + 0.5 * sin(depth * 245.0 + sin(q.x * 5.0 + t * 0.5) * 2.2 + warp * 8.0);
    float rippleEnv = exp(-depth * 3.8) * (0.3 + 0.7 * ripples);
    vec3 duneCol = mix(cVoid * 0.45, mix(cAtmo, cFlare, 0.28) * 1.28, clamp(rippleEnv, 0.0, 1.0));
    duneCol += cCore * exp(-depth * 14.0) * (0.4 + 0.5 * ripples) * crestBias;
    col = mix(col, duneCol, below);

  } else {
    // 4: WASH — calm atmospheric twilight gradient blooming from the lower-left.
    vec2 q = uv + vec2(-ptr.x * 0.14, ptr.y * 0.12);
    float diag = length((q - vec2(0.06, -0.06)) * vec2(0.82, 1.02)) + warp * 0.32;
    float glow = exp(-diag * 1.85);
    float mid = smoothstep(1.05, 0.1, q.y + (q.x - 0.3) * 0.18 + warp * 0.22);

    col = mix(cVoid * 0.72, cAtmo * 1.05, clamp(mid * (0.74 + 0.26 * n), 0.0, 1.0));
    col = mix(col, mix(cAtmo, cFlare, 0.42) * 1.32, clamp(glow * 0.88, 0.0, 1.0));
    col += cCore * exp(-diag * 2.6) * 0.92;
  }

  // Pinpoint twinkling star dust in dark sky regions.
  if (uStars > 0.01) {
    vec2 starUv = gl_FragCoord.xy * 0.28;
    vec2 cell = floor(starUv);
    float rnd = hash21(cell);
    if (rnd > 0.985) {
      vec2 offset = vec2(fract(rnd * 31.7), fract(rnd * 73.1)) * 0.6 + 0.2;
      float dist = length(fract(starUv) - offset);
      float dotGlow = smoothstep(0.24, 0.0, dist);
      float twinkle = 0.55 + 0.45 * sin(uTime * (1.8 + fract(rnd * 97.3) * 3.0) + rnd * 62.8);
      float darkMask = (1.0 - smoothstep(0.18, 0.72, dot(col, vec3(0.299, 0.587, 0.114)))) * (1.0 - occludeStars);
      col += mix(cCore, vec3(1.0), 0.55) * dotGlow * twinkle * darkMask * uStars * 0.88;
    }
  }

  // Analog film grain: fine luminance + subtle chromatic speckle, strongest in mid-tones.
  float lum = dot(col, vec3(0.299, 0.587, 0.114));
  float grainAmt = 0.055 + 0.075 * smoothstep(0.0, 0.35, lum) * (1.0 - smoothstep(0.58, 1.0, lum));
  vec3 speck = vec3(
    hash21(gl_FragCoord.xy * 1.13 + 3.1),
    hash21(gl_FragCoord.xy * 0.97 + 9.7),
    hash21(gl_FragCoord.xy * 1.31 + 5.3)
  ) - 0.5;
  col += speck * grainAmt * (0.62 + 0.38 * lum);

  // Fine dithering to keep dark gradients smooth.
  float dither = (hash21(gl_FragCoord.xy + fract(uTime) * 17.0) - 0.5) * 0.032;
  vec3 srgb = toSrgb(max(col, 0.0)) + dither;
  gl_FragColor = vec4(clamp(srgb, 0.0, 1.0), 1.0);
}
`;

/** Atmospheric orbital WebGL shader field with five selectable patterns and adaptive text contrast. */
export function Eclipse(props: EclipseProps) {
  const rest = omit(
    props,
    "preset",
    "colors",
    "shape",
    "interactive",
    "maxPixels",
    "speed",
    "grain",
    "stars",
    "scrim",
    "paused",
    "class",
    "style",
    "children",
  );
  const palette = (): string[] => props.colors ?? ECLIPSE_PRESETS[props.preset ?? "solar"];
  const shape = (): EclipseShape => props.shape ?? "horizon";
  const [lightBackdrop, setLightBackdrop] = createSignal(false);

  let root!: HTMLDivElement;
  let canvas!: HTMLCanvasElement;
  let field: ShaderField | undefined;
  let uniforms: Record<string, number | number[]> = {};

  const refresh = () => {
    if (!root?.isConnected) return;
    const resolved = resolveColors(root, palette());
    const voidLum = relativeLuminance(resolved[0] ?? 0, resolved[1] ?? 0, resolved[2] ?? 0);
    setLightBackdrop(voidLum > 0.42);
    uniforms = {
      uColors: resolved,
      uShape: SHAPE_INDEX[shape()],
      uStars: Math.min(Math.max(props.stars ?? 0.5, 0), 1),
    };
    field?.invalidate();
  };

  createEffect(
    () => [palette().join("|"), shape(), props.stars, props.speed, props.paused] as const,
    // The compute above tracks every input; refresh reads them again as a snapshot.
    () => untrack(refresh),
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
      maxPixels: () => props.maxPixels,
    });
    const stopTheme = onThemeChange(refresh);
    return () => {
      stopTheme();
      field?.dispose();
      field = undefined;
    };
  });

  const scrimStrength = () => Math.min(Math.max(props.scrim ?? 0.62, 0), 1);

  return (
    <div
      ref={root}
      data-slot="eclipse"
      data-contrast={lightBackdrop() ? "light" : "dark"}
      class={cn("relative isolate overflow-hidden text-foreground", props.class)}
      style={{
        background: fallback(palette(), shape()),
        "--foreground": lightBackdrop() ? "#09090b" : "#f8fafc",
        "--muted-foreground": lightBackdrop() ? "rgb(9 9 11 / 0.78)" : "rgb(248 250 252 / 0.82)",
        ...(typeof props.style === "object" ? props.style : {}),
      }}
      {...rest}
    >
      <canvas
        ref={canvas}
        aria-hidden="true"
        data-slot="eclipse-canvas"
        class="pointer-events-none absolute inset-0 z-0 size-full opacity-0 transition-opacity duration-700 data-ready:opacity-100"
      />
      <div
        aria-hidden="true"
        data-slot="eclipse-grain"
        class="pointer-events-none absolute inset-0 z-0 mix-blend-overlay"
        style={{ "background-image": GRAIN_TILE, opacity: props.grain ?? 0.18 }}
      />
      <div
        aria-hidden="true"
        data-slot="eclipse-scrim"
        class="pointer-events-none absolute inset-0 z-0"
        style={{
          background: `linear-gradient(to top, color-mix(in oklab, ${palette()[0]} ${Math.round(scrimStrength() * 100)}%, transparent) 0%, color-mix(in oklab, ${palette()[0]} ${Math.round(scrimStrength() * 52)}%, transparent) 40%, transparent 72%)`,
        }}
      />
      <div
        class={cn(
          "relative z-1 h-full",
          lightBackdrop()
            ? "[text-shadow:0_1px_12px_rgb(255_255_255/0.55)]"
            : "[text-shadow:0_1px_14px_rgb(0_0_0/0.5)]",
        )}
      >
        {props.children}
      </div>
    </div>
  );
}
