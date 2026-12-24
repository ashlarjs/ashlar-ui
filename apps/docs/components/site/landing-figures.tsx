import { createSignal, For, onSettled } from "solid-js";
import { Badge } from "@ashlar-ui/ui/components/badge";
import { Button } from "@ashlar-ui/ui/components/button";
import { SegmentedControl } from "@ashlar-ui/ui/components/segmented-control";
import { Kbd } from "@ashlar-ui/ui/components/kbd";
import { BoltIcon } from "@ashlar-ui/ui/icons";
import { reducedMotion } from "@ashlar-ui/ui/lib/motion";
import { cn } from "@ashlar-ui/ui/lib/utils";
import { fill } from "@/lib/i18n";

/*
 * Four hands-on figures for the landing page, one idea each:
 * 1. Fine-grained SolidJS 2 reactivity (update a single signal and watch only that text node patch while the component runs once)
 * 2. Desktop density (compare 28px vs 40px row heights)
 * 3. Keyboard navigation (move through a 5x3 grid with roving tabindex and arrow keys)
 * 4. Token cascade (swap a role and a radius, and every part follows)
 * Each stage is a live interactive region of the page, not a static illustration.
 */

export type FigureText = { title: string; body: string; hint: string };
type Role = "primary" | "success" | "warning" | "destructive";
type MetricKey = "latency" | "throughput" | "queue" | "uptime";

export type FiguresLabels = {
  figure: string;
  reactivity: FigureText & {
    patchOne: string;
    burst: string;
    renders: string;
    patches: string;
    metrics: Record<MetricKey, string>;
  };
  density: FigureText & { compact: string; comfortable: string; rows: string };
  keyboard: FigureText & { position: string };
  tokens: FigureText & { roles: Record<Role, string>; radius: string; save: string; cancel: string; shipped: string };
};

const ROWS = ["Overview", "Reports", "Playbooks", "Members", "Billing", "Settings", "Audit log", "Integrations"];

/** One surface per figure: a live stage, a hairline, then the caption. */
function Frame(props: { n: number; label: string; text: FigureText; children: any }) {
  return (
    <figure
      data-demo
      aria-label={`${props.label} ${props.n}: ${props.text.title}`}
      class="flex flex-col overflow-hidden rounded-2xl bg-card shadow-[inset_0_0_0_1px_var(--border)]"
    >
      <div class="relative flex h-68 items-center justify-center px-6 pt-9 pb-6">
        <span class="absolute top-4 right-5 font-mono text-[10.5px] tracking-[0.14em] text-muted-foreground/70 uppercase">
          {props.text.hint}
        </span>
        {props.children}
      </div>
      <figcaption class="flex flex-col gap-1.5 border-t border-border/70 px-5 py-4.5">
        <span class="flex items-baseline gap-2.5 text-ui-lg font-semibold tracking-tight">
          <span class="font-mono text-ui-xs font-normal text-muted-foreground tabular-nums">
            {String(props.n).padStart(2, "0")}
          </span>
          {props.text.title}
        </span>
        <span class="text-ui leading-relaxed text-pretty text-muted-foreground">{props.text.body}</span>
      </figcaption>
    </figure>
  );
}

const METRIC_SERIES: { key: MetricKey; values: readonly string[] }[] = [
  { key: "latency", values: ["11 ms", "9 ms", "12 ms", "8 ms", "10 ms"] },
  { key: "throughput", values: ["4.8k/s", "5.1k/s", "4.9k/s", "5.4k/s", "5.2k/s"] },
  { key: "queue", values: ["12", "9", "14", "7", "11"] },
  { key: "uptime", values: ["99.98%", "99.99%", "99.98%", "99.99%", "100.0%"] },
];

function Reactivity(props: { l: FiguresLabels["reactivity"]; figure: string }) {
  // In SolidJS 2, this component body executes once on mount; only individual signal text nodes update.
  let treeRenders = 0;
  treeRenders += 1;

  const [patches, setPatches] = createSignal(0);
  const [cursor, setCursor] = createSignal(0);
  const timers: number[] = [];

  const signals = METRIC_SERIES.map((series) => {
    const [step, setStep] = createSignal(0);
    const [hits, setHits] = createSignal(0);
    const [active, setActive] = createSignal(false);
    let flashTimer: number | undefined;

    const trigger = () => {
      setStep((s) => (s + 1) % series.values.length);
      setHits((h) => h + 1);
      setPatches((p) => p + 1);
      if (!reducedMotion()) {
        setActive(true);
        if (flashTimer !== undefined) window.clearTimeout(flashTimer);
        flashTimer = window.setTimeout(() => setActive(false), 420);
        timers.push(flashTimer);
      }
    };

    return {
      key: series.key,
      value: () => series.values[step()],
      hits,
      active,
      trigger,
    };
  });

  onSettled(() => () => timers.forEach((id) => window.clearTimeout(id)));

  const patchOne = () => {
    const idx = cursor();
    signals[idx]!.trigger();
    setCursor((idx + 1) % signals.length);
  };

  const burst = () => {
    const start = cursor();
    if (reducedMotion()) {
      for (let i = 0; i < signals.length; i++) {
        signals[(start + i) % signals.length]!.trigger();
      }
      setCursor(start);
      return;
    }
    for (let i = 0; i < signals.length; i++) {
      const id = window.setTimeout(() => {
        signals[(start + i) % signals.length]!.trigger();
      }, i * 110);
      timers.push(id);
    }
    setCursor(start);
  };

  return (
    <Frame n={1} label={props.figure} text={props.l}>
      <div class="flex w-full max-w-76 flex-col gap-3">
        <div class="grid grid-cols-[1fr_auto] gap-2">
          <Button size="sm" variant="secondary" onClick={patchOne} class="gap-1.5">
            <BoltIcon class="size-3.5" />
            {props.l.patchOne}
          </Button>
          <Button size="sm" variant="secondary" onClick={burst} class="tabular-nums">
            {props.l.burst}
          </Button>
        </div>
        <div data-signal-list class="overflow-hidden rounded-xl bg-background shadow-[inset_0_0_0_1px_var(--border)]">
          <For each={signals}>
            {(row) => (
              <button
                type="button"
                onClick={row.trigger}
                class={cn(
                  "flex h-8 w-full items-center justify-between gap-2 border-b border-border/60 px-3 text-start text-ui-sm outline-none transition-colors duration-200 hover:bg-fill-hover focus-key:bg-focus-highlight motion-reduce:transition-none",
                  row.active() && "bg-primary-subtle",
                )}
              >
                <span class="flex min-w-0 items-center gap-2">
                  <span
                    aria-hidden="true"
                    class={cn(
                      "size-1.5 shrink-0 rounded-full transition-colors duration-200 motion-reduce:transition-none",
                      row.active() ? "bg-primary" : row.hits() > 0 ? "bg-success" : "bg-border-strong",
                    )}
                  />
                  <span class="truncate text-muted-foreground">{props.l.metrics[row.key]}</span>
                </span>
                <span class="flex shrink-0 items-center gap-2 font-mono tabular-nums">
                  <span class="font-medium text-foreground">{row.value()}</span>
                  <span
                    class={cn(
                      "min-w-7 rounded-sm px-1 py-0.5 text-center text-[10.5px] leading-none transition-[opacity,background-color,color] duration-200 motion-reduce:transition-none",
                      row.hits() === 0 && "opacity-0",
                      row.active() ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground",
                    )}
                  >
                    {row.hits()}×
                  </span>
                </span>
              </button>
            )}
          </For>
          <div
            aria-live="polite"
            class="flex h-8 items-center justify-between gap-2 bg-well px-3 font-mono text-[11px] text-muted-foreground tabular-nums"
          >
            <span>{fill(props.l.renders, { count: String(treeRenders) })}</span>
            <span class={cn(patches() > 0 && "text-foreground")}>{fill(props.l.patches, { count: String(patches()) })}</span>
          </div>
        </div>
      </div>
    </Frame>
  );
}

function Density(props: { l: FiguresLabels["density"]; figure: string }) {
  const [mode, setMode] = createSignal<"compact" | "comfortable">("compact");
  const h = () => (mode() === "compact" ? 28 : 40);
  // The list is exactly five compact rows tall, so compact shows whole rows only.
  const fit = () => Math.floor(140 / h());
  return (
    <Frame n={2} label={props.figure} text={props.l}>
      <div class="flex w-full max-w-64 flex-col items-center gap-3">
        <SegmentedControl
          size="sm"
          ariaLabel={props.l.title}
          value={mode()}
          onChange={setMode}
          options={[
            { value: "compact", label: props.l.compact },
            { value: "comfortable", label: props.l.comfortable },
          ]}
        />
        <div
          class={cn(
            "box-content h-35 w-full overflow-hidden rounded-xl bg-background p-1 shadow-[inset_0_0_0_1px_var(--border)]",
            mode() === "comfortable" && "[mask-image:linear-gradient(to_bottom,black_70%,transparent)]",
          )}
        >
          <For each={ROWS}>
            {(r, i) => (
              <div
                class={cn(
                  "flex items-center rounded-lg px-2.5 text-ui transition-[height] duration-300 ease-(--ease-ash) motion-reduce:transition-none",
                  i() === 0 ? "bg-secondary font-medium text-foreground" : "text-muted-foreground",
                )}
                style={{ height: `${h()}px` }}
              >
                {r}
              </div>
            )}
          </For>
        </div>
        <span class="font-mono text-[11px] text-muted-foreground tabular-nums">
          {fill(props.l.rows, { count: String(fit()), size: String(h()) })}
        </span>
      </div>
    </Frame>
  );
}

function Keyboard(props: { l: FiguresLabels["keyboard"]; figure: string }) {
  const COLS = 6;
  const ROWS_N = 3;
  const [pos, setPos] = createSignal(7);
  const onKey = (e: KeyboardEvent) => {
    const d = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: COLS, ArrowUp: -COLS }[e.key];
    if (d === undefined) return;
    e.preventDefault();
    const next = pos() + d;
    if (next < 0 || next >= COLS * ROWS_N) return;
    if (Math.abs(d) === 1 && Math.floor(next / COLS) !== Math.floor(pos() / COLS)) return;
    setPos(next);
    (e.currentTarget as HTMLElement).querySelectorAll("button")[next]?.focus();
  };
  return (
    <Frame n={3} label={props.figure} text={props.l}>
      <div class="flex flex-col items-center gap-5">
        <div role="grid" aria-label={props.l.title} onKeyDown={onKey} class="relative grid gap-1.5">
          <For each={Array.from({ length: ROWS_N }, (_, row) => row)}>
            {(row) => (
              <div role="row" class="flex gap-1.5">
                <For each={Array.from({ length: COLS }, (_, col) => row * COLS + col)}>
                  {(i) => (
                    <div role="gridcell" aria-selected={pos() === i ? "true" : "false"}>
                      <button
                        type="button"
                        tabindex={pos() === i ? 0 : -1}
                        aria-label={fill(props.l.position, { row: String(row + 1), column: String((i % COLS) + 1) })}
                        onClick={() => void setPos(i)}
                        class={cn(
                          "block size-8 cursor-pointer rounded-lg outline-none transition-colors duration-150 motion-reduce:transition-none",
                          pos() === i ? "bg-foreground/16" : "bg-secondary hover:bg-fill-hover",
                        )}
                      />
                    </div>
                  )}
                </For>
              </div>
            )}
          </For>
          {/* The ring glides between cells, which is the point of the figure. */}
          <span
            aria-hidden="true"
            class="pointer-events-none absolute top-0 left-0 size-8 rounded-lg ring-2 ring-ring ring-offset-2 ring-offset-card transition-transform duration-200 ease-(--ease-ash) motion-reduce:transition-none"
            style={{ transform: `translate(${(pos() % COLS) * 38}px, ${Math.floor(pos() / COLS) * 38}px)` }}
          />
        </div>
        <div class="flex items-center gap-3">
          <span aria-hidden="true" class="flex gap-1">
            <Kbd size="sm">←</Kbd>
            <Kbd size="sm">↑</Kbd>
            <Kbd size="sm">↓</Kbd>
            <Kbd size="sm">→</Kbd>
          </span>
          <span aria-live="polite" class="font-mono text-[11px] text-muted-foreground tabular-nums">
            {fill(props.l.position, { row: String(Math.floor(pos() / COLS) + 1), column: String((pos() % COLS) + 1) })}
          </span>
        </div>
      </div>
    </Frame>
  );
}

/** Square and round are the extremes; default leaves the theme's own radius in place. */
const RADII = [
  { value: "square", label: "Square", px: "0px" },
  { value: "default", label: "Default", px: null },
  { value: "round", label: "Round", px: "9999px" },
] as const;
type RadiusKey = (typeof RADII)[number]["value"];

function Tokens(props: { l: FiguresLabels["tokens"]; figure: string }) {
  const [role, setRole] = createSignal<Role>("primary");
  const [radius, setRadius] = createSignal<RadiusKey>("default");
  // Primary keeps the theme's own value; pointing --primary at itself would leave it unset.
  const vars = () => {
    const px = RADII.find((r) => r.value === radius())!.px;
    return {
      ...(role() === "primary"
        ? {}
        : {
            "--primary": `var(--${role()})`,
            "--primary-foreground": `var(--${role()}-foreground)`,
            "--primary-hover": `color-mix(in oklab, var(--${role()}) 88%, black)`,
          }),
      ...(px == null
        ? {}
        : { "--control-radius": px, "--control-radius-md": px, "--control-radius-sm": px }),
    };
  };
  return (
    <Frame n={4} label={props.figure} text={props.l}>
      <div class="flex w-full max-w-80 flex-col items-center gap-4">
        <div class="flex flex-nowrap justify-center gap-0.5">
          <For each={["primary", "success", "warning", "destructive"] as Role[]}>
            {(r) => (
              <Button
                variant="ghost"
                size="xs"
                aria-pressed={role() === r ? "true" : "false"}
                onClick={() => void setRole(r)}
                class={cn(
                  "gap-1.5 rounded-full px-2.5",
                  role() === r ? "bg-secondary text-foreground" : "text-muted-foreground hover:text-foreground",
                )}
              >
                <span class="size-2 rounded-full" style={{ background: `var(--${r === "primary" ? "foreground" : r})` }} />
                {props.l.roles[r]}
              </Button>
            )}
          </For>
        </div>
        <div
          style={vars()}
          class={cn(
            "flex w-full items-center justify-between gap-3 rounded-xl bg-surface px-4 py-3.5 shadow-[inset_0_0_0_1px_var(--border)]",
            // Controls draw squircle corners, which stay a rounded square at any radius: a pill
            // needs the circular arc back.
            radius() === "round" && "[&_*]:[corner-shape:round]!",
          )}
        >
          {/* A soft tint of the role, so the badge follows it without shouting. */}
          <Badge variant="primary" class="bg-primary/14 text-primary">
            {props.l.shipped}
          </Badge>
          <div class="flex gap-2">
            <Button size="sm" variant="outline">
              {props.l.cancel}
            </Button>
            <Button size="sm">{props.l.save}</Button>
          </div>
        </div>
        <div class="flex items-center gap-2.5">
          <span class="font-mono text-[11px] text-muted-foreground">{props.l.radius}</span>
          <SegmentedControl
            size="sm"
            ariaLabel={props.l.radius}
            value={radius()}
            onChange={(v) => v && setRadius(v as RadiusKey)}
            options={RADII.map((r) => ({ value: r.value, label: r.label }))}
          />
        </div>
      </div>
    </Frame>
  );
}

export default function LandingFigures(props: { labels: FiguresLabels }) {
  return (
    <div class="grid gap-5 md:grid-cols-2">
      <Reactivity l={props.labels.reactivity} figure={props.labels.figure} />
      <Density l={props.labels.density} figure={props.labels.figure} />
      <Keyboard l={props.labels.keyboard} figure={props.labels.figure} />
      <Tokens l={props.labels.tokens} figure={props.labels.figure} />
    </div>
  );
}
