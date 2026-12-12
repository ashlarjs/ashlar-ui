import { createEffect, onSettled } from "solid-js";
import { cn } from "../lib/utils";

/**
 * Light Rays: vertical shafts of light that fade up, hold and fade out, staggered so the field never
 * settles into a pattern. One WebGL 1 full-screen triangle; every beam derives its position, width,
 * phase and colour from hashes of its index, so the whole field is a handful of uniforms.
 *
 * It renders at most ~1 megapixel at 30fps, only while on screen and the tab is visible. Sustained
 * slow frames halve the resolution once, then hold a still frame. Under reduced motion it paints one
 * still frame. Without WebGL the canvas stays empty, so put it behind content that reads on its own.
 */

export type LightRaysConfig = {
  /** Number of beams, up to 64. */
  count: number;
  /** Horizontal spread of the beams as a fraction of the width. */
  spread: number;
  /** Horizontal centre of the field, 0 (left) to 1 (right). */
  center: number;
  /** Beam width as a fraction of the canvas width. */
  width: number;
  widthVariance: number;
  softness: number;
  glow: number;
  /** Change it to reshuffle the field; the same seed always draws the same field. */
  seed: number;
  /** Where beams start, as a fraction of the height (negative starts above the top). */
  top: number;
  length: number;
  lengthVariance: number;
  featherTop: number;
  featherBottom: number;
  shape: number;
  taper: number;
  edgeFade: number;
  /** Clock multiplier. */
  speed: number;
  /** Seconds per beam life cycle. */
  cycle: number;
  /** Share of the cycle a beam is lit. */
  duty: number;
  fade: number;
  stagger: number;
  sway: number;
  swaySpeed: number;
  shimmer: number;
  shimmerSpeed: number;
  /** Three hex colours; each beam picks a point on the A → B → C ramp. */
  colorA: string;
  colorB: string;
  colorC: string;
  /** Hex colour painted behind the beams, at `backgroundAlpha`. */
  background: string;
  backgroundAlpha: number;
  intensity: number;
  exposure: number;
  /** 0: beams add light. 1: beams paint their own colour, so greys and dark colours read too. */
  ink: number;
  /** Dither against 8-bit banding. */
  grain: number;
};

const BASE: LightRaysConfig = {
  count: 17, spread: 0.68, center: 0.5, width: 0.0095, widthVariance: 0.33, softness: 0.91, glow: 0.26, seed: 34,
  top: -0.49, length: 0.92, lengthVariance: 0.56, featherTop: 0.34, featherBottom: 0.55, shape: 1.52, taper: 1.9, edgeFade: 0.07,
  speed: 1.81, cycle: 5.9, duty: 0.62, fade: 0.315, stagger: 1, sway: 0.006, swaySpeed: 0.35, shimmer: 0.77, shimmerSpeed: 0.42,
  colorA: "#4f8bff", colorB: "#5cecff", colorC: "#ff5c8d", background: "#000000", backgroundAlpha: 0,
  intensity: 1.35, exposure: 1.15, ink: 0, grain: 0.06,
};

export const LIGHT_RAYS_PRESETS = {
  default: BASE,
  /** Brushed metal. Only possible with `ink` up: additively these greys vanish. */
  silver: {
    ...BASE, count: 22, spread: 1.1, width: 0.012, widthVariance: 0.7, softness: 0.8, glow: 0.12, shimmer: 0.9, shimmerSpeed: 0.6,
    colorA: "#b9bcc4", colorB: "#8d919b", colorC: "#e8eaee", ink: 0.88, intensity: 1, exposure: 1,
  },
  /** Fewer, wider, cooler beams that read as atmosphere rather than rays. */
  aurora: {
    ...BASE, count: 12, spread: 1.5, width: 0.075, widthVariance: 0.6, softness: 0.12, glow: 0.35, length: 1.2, featherTop: 0.35,
    featherBottom: 0.6, shape: 0.9, taper: 1.2, cycle: 11, duty: 0.8, fade: 0.5, sway: 0.03, colorA: "#1e6bff", colorB: "#59f2d6",
    colorC: "#9a6bff", intensity: 0.85, exposure: 1.4, shimmer: 0.25,
  },
  /** Sparse hairlines, quiet enough to set dense copy over. */
  minimal: {
    ...BASE, count: 14, spread: 1.1, width: 0.0035, widthVariance: 0.5, softness: 1.6, glow: 0.06, length: 0.75, featherBottom: 0.65,
    taper: 1.2, cycle: 9, duty: 0.45, colorA: "#7aa2ff", colorB: "#ffffff", colorC: "#c8d8ff", intensity: 1.1, exposure: 1, shimmer: 0,
  },
} satisfies Record<string, LightRaysConfig>;

export type LightRaysPreset = keyof typeof LIGHT_RAYS_PRESETS;

export interface LightRaysProps {
  preset?: LightRaysPreset;
  /** Overrides on top of the preset. */
  config?: Partial<LightRaysConfig>;
  paused?: boolean;
  class?: string;
}

const COLOR_KEYS = new Set(["colorA", "colorB", "colorC", "background"]);
const UNIFORM_KEYS = (Object.keys(BASE) as (keyof LightRaysConfig)[]).filter((k) => k !== "speed");
const uniformName = (key: string) => `u${key.charAt(0).toUpperCase()}${key.slice(1)}`;

function hexToRgb(hex: string): [number, number, number] {
  const v = hex.replace("#", "");
  const full = v.length === 3 ? v.split("").map((c) => c + c).join("") : v;
  const int = Number.parseInt(full, 16);
  if (!Number.isFinite(int)) return [0, 0, 0];
  return [((int >> 16) & 255) / 255, ((int >> 8) & 255) / 255, (int & 255) / 255];
}

const VERTEX_SHADER = `
attribute vec2 aPosition;
varying vec2 vUv;

void main() {
  vUv = aPosition * 0.5 + 0.5;
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER = `
precision highp float;

varying vec2 vUv;

uniform float uTime;

uniform float uCount;
uniform float uSpread;
uniform float uCenter;
uniform float uWidth;
uniform float uWidthVariance;
uniform float uSoftness;
uniform float uGlow;
uniform float uSeed;

uniform float uTop;
uniform float uLength;
uniform float uLengthVariance;
uniform float uFeatherTop;
uniform float uFeatherBottom;
uniform float uShape;
uniform float uTaper;
uniform float uEdgeFade;

uniform float uCycle;
uniform float uDuty;
uniform float uFade;
uniform float uStagger;
uniform float uSway;
uniform float uSwaySpeed;
uniform float uShimmer;
uniform float uShimmerSpeed;

uniform vec3  uColorA;
uniform vec3  uColorB;
uniform vec3  uColorC;
uniform vec3  uBackground;
uniform float uBackgroundAlpha;
uniform float uIntensity;
uniform float uExposure;
uniform float uInk;
uniform float uGrain;

const int MAX_RAYS = 64;
const float TAU = 6.2831853;

// Cheap, stable hashes. Every per-ray property comes from these, so the same
// seed always produces the same field — reloading the page does not reshuffle
// a composition you just spent ten minutes tuning.
float hash11(float p) {
  p = fract(p * 0.1031);
  p *= p + 33.33;
  p *= p + p;
  return fract(p);
}

float hash21(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

// A → B → C ramp, so three pickers cover a gradient rather than three stripes.
vec3 rampColor(float t) {
  return t < 0.5 ? mix(uColorA, uColorB, t * 2.0) : mix(uColorB, uColorC, (t - 0.5) * 2.0);
}

void main() {
  float x = vUv.x;
  // Flip so y = 0 is the top edge: every "start"/"length" control reads
  // top-down, matching how the band sits on the page.
  float y = 1.0 - vUv.y;

  vec3 light = vec3(0.0);
  float coverage = 0.0;

  for (int i = 0; i < MAX_RAYS; i++) {
    if (float(i) >= uCount) break;

    float fi = float(i) + uSeed * 7.13;
    float hx = hash11(fi * 1.13 + 0.7);
    float hw = hash11(fi * 2.71 + 5.3);
    float hp = hash11(fi * 3.37 + 11.1);
    float hc = hash11(fi * 4.91 + 17.9);
    float hl = hash11(fi * 6.19 + 23.3);
    float hs = hash11(fi * 7.53 + 29.7);

    // Life cycle. Each beam runs its own copy of the same envelope, offset by
    // its phase hash: rise over uFade, hold, fall over uFade, then sit dark
    // for whatever share of the cycle uDuty leaves over.
    float phase = fract(uTime / max(uCycle, 0.01) + hp * uStagger + float(i) * 0.0137);
    float lit = phase / max(uDuty, 0.001);
    if (lit > 1.0) continue;

    float fade = clamp(uFade, 0.001, 0.5);
    float env = smoothstep(0.0, fade, lit) * (1.0 - smoothstep(1.0 - fade, 1.0, lit));
    if (env <= 0.0) continue;

    // Vertical extent, evaluated before the horizontal profile so beams that
    // do not reach this row cost nothing more.
    float len = max(uLength * (1.0 - uLengthVariance * hl), 0.001);
    float along = (y - uTop) / len;
    float mask =
      smoothstep(0.0, max(uFeatherTop, 0.0005), along) *
      (1.0 - smoothstep(1.0 - max(uFeatherBottom, 0.0005), 1.0, along));
    if (mask <= 0.0) continue;
    mask = pow(mask, uShape);

    float center = uCenter + (hx - 0.5) * uSpread;
    center += sin(uTime * uSwaySpeed * (0.4 + hs) + hp * TAU) * uSway;

    // Width varies per beam and again along its length, which is what turns a
    // rectangle into a shaft of light.
    float width = uWidth * (1.0 + (hw - 0.5) * 2.0 * uWidthVariance);
    width *= mix(1.0, uTaper, clamp(along, 0.0, 1.0));
    width = max(width, 0.0002);

    float dx = (x - center) / width;
    float d2 = dx * dx;
    // Two gaussians: a tight core for the beam, a very wide one for the bloom
    // around it. Summing them is far cheaper than an actual blur pass.
    float core = exp(-d2 * (1.0 + uSoftness * 8.0));
    float halo = exp(-d2 * 0.22) * uGlow;

    float shimmer = 1.0 + uShimmer * sin(along * 14.0 - uTime * uShimmerSpeed * 4.0 + hp * TAU);

    float amount = (core + halo) * mask * env * max(shimmer, 0.0);
    light += rampColor(hc) * amount;
    // The same accumulation without colour: how much beam covers this pixel,
    // which is what the paint path needs (see uInk below).
    coverage += amount;
  }

  float edge = max(uEdgeFade, 0.0005);
  float edgeMask = smoothstep(0.0, edge, x) * (1.0 - smoothstep(1.0 - edge, 1.0, x));
  light *= edgeMask;
  coverage *= edgeMask;

  // Tone map, so pushing intensity blooms toward white instead of clipping
  // each channel independently into neon.
  vec3 color = vec3(1.0) - exp(-light * uIntensity * uExposure);
  float lightAlpha = clamp(max(color.r, max(color.g, color.b)), 0.0, 1.0);

  // Paint path. Additively, a beam only ever *adds* light: grey barely shows
  // against a pale background and black shows not at all, which rules out the
  // whole silver end of the palette. Here the beam's own colour is laid over
  // the background with its coverage as alpha instead, so any colour reads —
  // and a silver ramp comes out as brushed metal rather than nothing.
  float ink = clamp(uInk, 0.0, 1.0);
  vec3 premultipliedRay = color;
  float rayAlpha = lightAlpha;
  if (ink > 0.0) {
    float cov = clamp(coverage * uIntensity * uExposure, 0.0, 1.0);
    // light is colour x coverage, so dividing gives the beam colour back.
    vec3 paint = coverage > 0.0001 ? light / coverage : vec3(0.0);
    premultipliedRay = mix(color, paint * cov, ink);
    rayAlpha = mix(lightAlpha, cov, ink);
  }
  color = premultipliedRay;
  float bgAlpha = clamp(uBackgroundAlpha, 0.0, 1.0) * (1.0 - rayAlpha);

  vec3 premultiplied = color + uBackground * bgAlpha;
  float alpha = rayAlpha + bgAlpha;

  // Dither. These gradients are almost entirely low-frequency, which is
  // exactly where 8-bit banding shows up as visible steps.
  float noise = hash21(gl_FragCoord.xy + fract(uTime) * 91.7) - 0.5;
  premultiplied += noise * uGrain;
  alpha += noise * uGrain * 0.5;

  gl_FragColor = vec4(clamp(premultiplied, 0.0, 1.0), clamp(alpha, 0.0, 1.0));
}
`;

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

type Renderer = { invalidate: () => void; sync: (visible: boolean) => void; dispose: () => void };

function createRenderer(canvas: HTMLCanvasElement, readConfig: () => LightRaysConfig, readPaused: () => boolean): Renderer | null {
  const gl = canvas.getContext("webgl", {
    alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: "low-power",
  });
  if (!gl) return null;
  const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
  const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
  const program = gl.createProgram();
  const disposeProgram = () => {
    if (program) gl.deleteProgram(program);
    if (vertex) gl.deleteShader(vertex);
    if (fragment) gl.deleteShader(fragment);
  };
  if (!vertex || !fragment || !program) {
    disposeProgram();
    return null;
  }
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    disposeProgram();
    return null;
  }
  gl.useProgram(program);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, "aPosition");
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  const locations = new Map([...UNIFORM_KEYS, "time"].map((key) => [key, gl.getUniformLocation(program, uniformName(key))] as const));

  const debug = gl.getExtension("WEBGL_debug_renderer_info");
  const software = !!debug && /swiftshader|llvmpipe|software/i.test(String(gl.getParameter(debug.UNMASKED_RENDERER_WEBGL)));
  let still = software;
  let quality = software ? 0.5 : 1;
  let visible = false;
  let dirty = true;
  let sizeDirty = true;
  let uploaded: LightRaysConfig | undefined;
  let frame = 0;
  let shaderTime = 0;
  let lastPaint = 0;
  let lastFrame = 0;
  let sampleTime = 0;
  let samples = 0;

  const schedule = () => {
    if (!frame && visible && (dirty || (!still && !readPaused()))) frame = requestAnimationFrame(render);
  };
  const invalidate = () => {
    dirty = true;
    schedule();
  };
  const resize = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    // Soft light needs far fewer pixels than text: cap at ~1 megapixel and 1x DPR.
    const ratio = Math.min(window.devicePixelRatio || 1, 1, Math.sqrt(1_000_000 / Math.max(1, w * h))) * quality;
    const width = Math.max(1, Math.floor(w * ratio));
    const height = Math.max(1, Math.floor(h * ratio));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
    }
    sizeDirty = false;
  };
  const render = (now: number) => {
    frame = 0;
    if (!visible) return;
    // Sustained missed frames lower resolution once, then hold a still image.
    if (lastFrame && !still && !readPaused()) {
      sampleTime += now - lastFrame;
      samples++;
      if (samples >= 24) {
        if (sampleTime / samples > 45) {
          if (quality > 0.5) {
            quality = 0.5;
            sizeDirty = true;
          } else still = true;
          dirty = true;
        }
        samples = 0;
        sampleTime = 0;
      }
    }
    lastFrame = now;
    if (dirty || now - lastPaint >= 1000 / 30 - 1) {
      const current = readConfig();
      if (!still && !readPaused() && lastPaint) shaderTime += Math.min((now - lastPaint) / 1000, 0.1) * current.speed;
      if (sizeDirty) resize();
      if (uploaded !== current) {
        for (const key of UNIFORM_KEYS) {
          const location = locations.get(key);
          if (location == null) continue;
          if (COLOR_KEYS.has(key)) gl.uniform3f(location, ...hexToRgb(String(current[key])));
          else gl.uniform1f(location, Number(current[key]));
        }
        uploaded = current;
      }
      gl.uniform1f(locations.get("time") ?? null, shaderTime);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      canvas.dataset.ready = "";
      dirty = false;
      lastPaint = now;
    }
    schedule();
  };
  const observer = new ResizeObserver(() => {
    sizeDirty = true;
    invalidate();
  });
  observer.observe(canvas);
  return {
    invalidate,
    sync(next) {
      if (visible !== next) {
        visible = next;
        lastPaint = lastFrame = samples = sampleTime = 0;
      }
      if (!visible) {
        cancelAnimationFrame(frame);
        frame = 0;
      } else schedule();
    },
    dispose() {
      visible = false;
      delete canvas.dataset.ready;
      cancelAnimationFrame(frame);
      observer.disconnect();
      gl.deleteBuffer(buffer);
      disposeProgram();
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}

export function LightRays(props: LightRaysProps) {
  let canvas!: HTMLCanvasElement;
  let renderer: Renderer | null = null;
  let reduced = false;
  const config = (): LightRaysConfig => ({ ...LIGHT_RAYS_PRESETS[props.preset ?? "default"], ...props.config });
  let current = config();

  createEffect(
    () => [config(), props.paused] as const,
    ([next]) => {
      current = next;
      renderer?.invalidate();
    },
  );

  onSettled(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    reduced = motion.matches;
    let near = false;
    const sync = () => {
      const visible = near && document.visibilityState === "visible";
      if (visible && !renderer) renderer = createRenderer(canvas, () => current, () => !!props.paused || reduced);
      renderer?.sync(visible);
    };
    const onMotion = () => {
      reduced = motion.matches;
      renderer?.invalidate();
    };
    const io = new IntersectionObserver(([entry]) => {
      near = entry!.isIntersecting;
      sync();
    }, { rootMargin: "160px 0px" });
    io.observe(canvas);
    motion.addEventListener("change", onMotion);
    document.addEventListener("visibilitychange", sync);
    return () => {
      io.disconnect();
      motion.removeEventListener("change", onMotion);
      document.removeEventListener("visibilitychange", sync);
      renderer?.dispose();
      renderer = null;
    };
  });

  return (
    <canvas
      ref={canvas}
      aria-hidden="true"
      class={cn("pointer-events-none opacity-0 transition-opacity duration-700 data-ready:opacity-100", props.class)}
    />
  );
}
