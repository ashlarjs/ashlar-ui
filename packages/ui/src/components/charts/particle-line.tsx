import {
  createEffect,
  createMemo,
  createSignal,
  createUniqueId,
  onSettled,
  Show,
  untrack,
} from "solid-js";
import { animate } from "motion";
import { curveMonotoneX, line as d3line, type CurveFactory } from "d3-shape";
import { EASE_IN_OUT, reducedMotion } from "../../lib/motion";
import { isFiniteNumber, num, type Row, useChart } from "./chart";
import { Line } from "./line";

/**
 * - `assemble`: a swarm drifts in and settles onto the line.
 * - `comet`: the head streams a long tail of embers behind it.
 * - `stardust`: the head leaves dust that rises and lingers.
 */
export type ParticleLineEffect = "assemble" | "comet" | "stardust";

export interface ParticleLineProps {
  /** Key of the values to plot. */
  dataKey: string;
  /** Name in the tooltip and legend. Default: `dataKey`. */
  label?: string;
  /** Value axis. Default `"left"`. */
  yAxisId?: string;
  /** Default `curveMonotoneX`. */
  curve?: CurveFactory;
  /** Default 2.5. */
  strokeWidth?: number;
  /**
   * Colours cycled along the line and its particles, left to right. The first is the resting
   * stroke. Default: `var(--chart-3)`, `var(--chart-1)`, `var(--chart-5)`.
   */
  colors?: readonly string[];
  /** Reveal style. Default `"assemble"`. */
  effect?: ParticleLineEffect;
  /** Time for the front to cross the plot, in ms. Default 1100. */
  duration?: number;
  /** Wait before the reveal, in ms. Default 0. */
  delay?: number;
  /** Particles per px of line. Default 1.2. */
  density?: number;
  /** How far particles travel, in px. Default 120. */
  spread?: number;
  /** Listed in the tooltip and legend. Default true. */
  tooltip?: boolean;
  /** Formats this series' values in the tooltip. */
  formatValue?: (value: number, row: Row) => string;
}

interface Preset {
  /** 0: particles converge onto the line. 1: the head emits them. */
  mode: 0 | 1;
  life: [number, number];
  speed: [number, number];
  /** 0 sprays every way, 1 streams straight back along the line. */
  backward: number;
  /** px/s², positive falls. */
  gravity: number;
  drag: number;
  size: [number, number];
  /** Emitted per second at the head. */
  rate: number;
  flare: number;
}

const PRESETS: Record<ParticleLineEffect, Preset> = {
  assemble: {
    mode: 0,
    life: [0.15, 0.7],
    speed: [0, 0],
    backward: 0,
    gravity: 0,
    drag: 0,
    size: [0.8, 2.2],
    rate: 0,
    flare: 0,
  },
  comet: {
    mode: 1,
    life: [0.7, 1.6],
    speed: [40, 160],
    backward: 0.92,
    gravity: -12,
    drag: 1.1,
    size: [1, 3],
    rate: 520,
    flare: 26,
  },
  stardust: {
    mode: 1,
    life: [0.9, 2.1],
    speed: [8, 40],
    backward: 0.25,
    gravity: -30,
    drag: 0.9,
    size: [0.7, 2.2],
    rate: 300,
    flare: 16,
  },
};

const DEFAULT_COLORS = [
  "var(--chart-3)",
  "var(--chart-1)",
  "var(--chart-5)",
] as const;
const MAX_PARTICLES = 6000;
const MAX_DPR = 2;
/** The head's flare fades over this long after the front arrives (s). */
const COOL_S = 0.6;

/** A cubic-bezier easing as a function of progress. */
function bezier([x1, y1, x2, y2]: readonly [number, number, number, number]) {
  const axis = (a: number, b: number, t: number) =>
    3 * a * t * (1 - t) ** 2 + 3 * b * t * t * (1 - t) + t ** 3;
  return (x: number) => {
    let lo = 0;
    let hi = 1;
    for (let i = 0; i < 24; i++) {
      const mid = (lo + hi) / 2;
      if (axis(x1, x2, mid) < x) lo = mid;
      else hi = mid;
    }
    return axis(y1, y2, (lo + hi) / 2);
  };
}

function seeded(seed: number) {
  let s = seed % 2147483647 || 1;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

/** Resolves CSS colours (`var(--chart-1)`) to strings a canvas can paint. */
function resolveColors(el: HTMLElement, colors: readonly string[]) {
  const probe = document.createElement("span");
  probe.style.display = "none";
  el.appendChild(probe);
  const out = colors.map((c) => {
    probe.style.color = c;
    return getComputedStyle(probe).color;
  });
  probe.remove();
  return out;
}

/** True when the surface behind the chart is dark, so additive light reads well on it. */
function darkSurface(el: HTMLElement) {
  const c = document.createElement("canvas").getContext("2d");
  if (!c) return true;
  let node: HTMLElement | null = el;
  let bg = "rgba(0, 0, 0, 0)";
  while (node && /rgba\(.*,\s*0\)|transparent/.test(bg)) {
    bg = getComputedStyle(node).backgroundColor;
    node = node.parentElement;
  }
  c.fillStyle = bg;
  c.fillRect(0, 0, 1, 1);
  const [r, g, b] = c.getImageData(0, 0, 1, 1).data;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b < 128;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** Where it lands (assemble only). */
  tx: number;
  ty: number;
  born: number;
  life: number;
  size: number;
  color: string;
  twinkle: number;
}

/**
 * A line that draws itself in with particles. The reveal plays once on a canvas over the plot; the
 * resting line is an ordinary `Line`, so hover, the tooltip and the legend behave the same.
 * Goes inside `LineChart` or `ComposedChart`.
 *
 * shortcut: Canvas 2D rather than WebGL, so density tops out at a few thousand particles; move to
 * WebGL if a design needs tens of thousands.
 */
export function ParticleLine(props: ParticleLineProps) {
  const chart = useChart();
  const uid = createUniqueId();
  const colors = () => (props.colors?.length ? props.colors : DEFAULT_COLORS);
  const preset = () => PRESETS[props.effect ?? "assemble"];
  const duration = () => (props.duration ?? 1100) / 1000;
  const delay = () => (props.delay ?? 0) / 1000;
  const ease = bezier(EASE_IN_OUT);

  /** 0 → 1: how far across the plot the line is drawn. */
  const [front, setFront] = createSignal(
    untrack(() => (chart.animated() ? 0 : 1)),
  );
  const [running, setRunning] = createSignal(false);
  let path: SVGPathElement | undefined;
  let canvas: HTMLCanvasElement | undefined;

  const d = createMemo(() => {
    const y = chart.yScale(props.yAxisId);
    const rows = chart
      .renderData()
      .filter((r) => isFiniteNumber(num(r[props.dataKey])));
    return (
      d3line<Row>()
        .x((r) => chart.x(r))
        .y((r) => y(num(r[props.dataKey])))
        .curve(props.curve ?? curveMonotoneX)(rows) ?? ""
    );
  });

  chart.registerSlot("overlay", () => (
    <Show when={running()}>
      <canvas
        ref={canvas}
        aria-hidden="true"
        class="absolute inset-0"
        style={{ width: `${chart.width()}px`, height: `${chart.height()}px` }}
      />
    </Show>
  ));

  let played = false;
  createEffect(
    () => chart.innerWidth() > 0 && d().length > 0,
    (ready) => {
      if (!ready || played) return;
      played = true;
      if (!untrack(chart.animated) || reducedMotion()) {
        setFront(1);
        return;
      }
      setRunning(true);
    },
  );

  let raf = 0;
  let stopFront: { stop: () => void } | undefined;
  // The canvas mounts with `running`; start on the next frame, once it is in the DOM.
  createEffect(running, (on) => {
    if (!on) return;
    raf = requestAnimationFrame(start);
  });
  onSettled(() => () => {
    cancelAnimationFrame(raf);
    stopFront?.stop();
  });

  function start() {
    const el = canvas;
    const svgPath = path;
    if (!el || !svgPath) return (setRunning(false), setFront(1));
    const ctx = el.getContext("2d");
    if (!ctx) return (setRunning(false), setFront(1));
    const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
    const W = chart.width();
    const H = chart.height();
    el.width = Math.round(W * dpr);
    el.height = Math.round(H * dpr);
    ctx.scale(dpr, dpr);
    const m = chart.margin();
    const iw = chart.innerWidth();
    const palette = resolveColors(el, colors());
    const additive = darkSurface(el);
    const p = preset();
    const spread = props.spread ?? 120;
    const rand = seeded(7);

    // Sample the drawn path every 2px, in canvas coordinates.
    const total = svgPath.getTotalLength();
    const steps = Math.max(2, Math.ceil(total / 2));
    const xs = new Float32Array(steps + 1);
    const ys = new Float32Array(steps + 1);
    for (let i = 0; i <= steps; i++) {
      const pt = svgPath.getPointAtLength((i / steps) * total);
      xs[i] = pt.x + m.left;
      ys[i] = pt.y + m.top;
    }
    const colorAt = (x: number) =>
      palette[
        Math.min(
          palette.length - 1,
          Math.floor(((x - m.left) / (iw || 1)) * palette.length),
        )
      ] ?? palette[0];
    /** Sample index at the front's x position. */
    const indexAt = (x: number) => {
      let lo = 0;
      let hi = steps;
      while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if (xs[mid] < x) lo = mid + 1;
        else hi = mid;
      }
      return lo;
    };

    const particles: Particle[] = [];
    const lerp = (a: number, b: number) => a + (b - a) * rand();
    // assemble: one particle per landing spot, launched so it lands as the front passes.
    if (p.mode === 0) {
      const count = Math.min(
        MAX_PARTICLES,
        Math.round(total * (props.density ?? 1.2)),
      );
      for (let k = 0; k < count; k++) {
        const i = Math.floor(rand() * steps);
        const fraction = (xs[i] - m.left) / (iw || 1);
        const flight = lerp(0.35, 0.8);
        const angle = rand() * Math.PI * 2;
        const r = spread * (0.3 + rand() * 0.7);
        // invert the eased front: when does it reach this x?
        let lo = 0;
        let hi = 1;
        for (let s = 0; s < 18; s++) {
          const mid = (lo + hi) / 2;
          if (ease(mid) < fraction) lo = mid;
          else hi = mid;
        }
        particles.push({
          tx: xs[i] + (rand() - 0.5) * 2,
          ty: ys[i] + (rand() - 0.5) * 2,
          x: xs[i] + Math.cos(angle) * r,
          y: ys[i] + Math.sin(angle) * r,
          vx: 0,
          vy: 0,
          born: delay() + lo * duration() - flight,
          life: flight + lerp(...p.life),
          size: lerp(...p.size),
          color: colorAt(xs[i]),
          twinkle: rand() * Math.PI * 2,
        });
      }
    }

    const endAt = delay() + duration() + p.life[1] + COOL_S;
    const t0 = performance.now();
    let last = 0;
    let carry = 0;
    stopFront = animate(0, 1, {
      duration: duration(),
      delay: delay(),
      ease: EASE_IN_OUT as unknown as [number, number, number, number],
      onUpdate: setFront,
    });

    const frame = () => {
      const t = (performance.now() - t0) / 1000;
      const dt = Math.min(0.05, t - last);
      last = t;
      const linear = Math.min(1, Math.max(0, (t - delay()) / duration()));
      const fx = m.left + ease(linear) * iw;
      const head = Math.min(steps, indexAt(fx));
      const hx = xs[head];
      const hy = ys[head];
      const cooling =
        t > delay() + duration()
          ? Math.max(0, 1 - (t - delay() - duration()) / COOL_S)
          : 1;

      // comet and stardust: emit at the head while it moves.
      if (
        p.mode === 1 &&
        t >= delay() &&
        linear < 1 &&
        particles.length < MAX_PARTICLES
      ) {
        carry += p.rate * (props.density ?? 1.2) * dt;
        const back = Math.max(0, head - 3);
        const tx = hx - xs[back];
        const ty = hy - ys[back];
        const tl = Math.hypot(tx, ty) || 1;
        while (carry >= 1) {
          carry -= 1;
          const a =
            Math.atan2(-ty / tl, -tx / tl) +
            (rand() - 0.5) * Math.PI * 2 * (1 - p.backward);
          const v = lerp(...p.speed) * (spread / 150);
          particles.push({
            x: hx,
            y: hy,
            tx: 0,
            ty: 0,
            vx: Math.cos(a) * v,
            vy: Math.sin(a) * v,
            born: t,
            life: lerp(...p.life),
            size: lerp(...p.size),
            color: colorAt(hx),
            twinkle: rand() * Math.PI * 2,
          });
        }
      }

      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = additive ? "lighter" : "source-over";
      for (const q of particles) {
        const age = t - q.born;
        if (age < 0 || age > q.life) continue;
        let alpha: number;
        let x: number;
        let y: number;
        if (p.mode === 0) {
          const flight = q.life - (p.life[0] + p.life[1]) / 2;
          const k = Math.min(1, age / Math.max(0.01, flight));
          const e = 1 - (1 - k) ** 3;
          x = q.x + (q.tx - q.x) * e;
          y = q.y + (q.ty - q.y) * e;
          alpha =
            k < 1 ? k : Math.max(0, 1 - (age - flight) / (q.life - flight));
        } else {
          q.vx *= Math.exp(-p.drag * dt);
          q.vy = q.vy * Math.exp(-p.drag * dt) + p.gravity * dt;
          q.x += q.vx * dt;
          q.y += q.vy * dt;
          x = q.x;
          y = q.y;
          alpha = (1 - age / q.life) ** 1.5;
        }
        alpha *= 0.65 + 0.35 * Math.sin(q.twinkle + age * 14);
        ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
        ctx.fillStyle = q.color;
        ctx.beginPath();
        ctx.arc(x, y, q.size, 0, Math.PI * 2);
        ctx.fill();
      }

      // The flare at the head.
      if (p.flare > 0 && t >= delay() && cooling > 0) {
        const g = ctx.createRadialGradient(hx, hy, 0, hx, hy, p.flare);
        g.addColorStop(0, colorAt(hx));
        g.addColorStop(1, "transparent");
        ctx.globalAlpha = 0.9 * cooling;
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(hx, hy, p.flare, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      if (t < endAt) raf = requestAnimationFrame(frame);
      else setRunning(false);
    };
    raf = requestAnimationFrame(frame);
  }

  return (
    <g data-slot="chart-particle-line">
      <defs>
        <clipPath id={`${uid}-front`}>
          <rect
            x={-chart.margin().left}
            y={-chart.margin().top}
            width={chart.margin().left + chart.innerWidth() * front() + 2}
            height={chart.height()}
          />
        </clipPath>
      </defs>
      <path ref={path} d={d()} fill="none" stroke="none" />
      <g clip-path={`url(#${uid}-front)`}>
        <Line
          dataKey={props.dataKey}
          label={props.label}
          yAxisId={props.yAxisId}
          curve={props.curve}
          stroke={colors()[0]}
          strokeWidth={props.strokeWidth ?? 2.5}
          fadeEdges={false}
          glow
          tooltip={props.tooltip}
          formatValue={props.formatValue}
        />
      </g>
    </g>
  );
}
