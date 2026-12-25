import { useFormatLocale } from "../components/locale-provider";
import { SegmentedControl } from "../components/segmented-control";
import { ContinuousSlider } from "../components/slider";
import { Input } from "../components/input";
import { Button } from "../components/button";
import {
  For,
  Show,
  createMemo,
  createSignal,
  createUniqueId,
  onCleanup,
  onSettled,
} from "solid-js";
export type TimelineSpan = {
  id: string;
  label: string;
  start: number;
  duration: number;
  detail?: string;
  lane?: string;
  parents?: readonly string[];
  parentId?: string;
  wait?: boolean;
  running?: boolean;
  cost?: number;
  tokens?: number;
};
type Props = {
  title: string;
  spans: readonly TimelineSpan[];
  format: (value: number) => string;
  mode: "critical" | "lanes" | "timing" | "trace" | "flame";
  reset?: string;
  searchLabel?: string;
  now?: number;
  hint?: string;
  metrics?: { time: string; tokens: string; cost: string; formatCost: (v: number) => string };
};
const end = (s: TimelineSpan) => s.start + s.duration;
const hue = (i: number) => "var(--chart-" + [3, 6, 2, 1, 7, 8][i % 6] + ")";
const mix = (c: string, n: number) => "color-mix(in oklab, " + c + " " + n + "%, transparent)";
// A dependency can delay its successor. Preserve the original gap when the parent shortens.
export function scheduleSpans(
  source: readonly TimelineSpan[],
  changes: Readonly<Record<string, number>>,
) {
  const byId = new Map(source.map((t) => [t.id, t]));
  const resolved = new Map<string, TimelineSpan>(),
    visiting = new Set<string>();
  function visit(t: TimelineSpan): TimelineSpan {
    const known = resolved.get(t.id);
    if (known) return known;
    visiting.add(t.id);
    const parents = (t.parents ?? []).flatMap((id) => {
      const v = byId.get(id);
      return v && !visiting.has(id) ? [v] : [];
    });
    const start = parents.length
      ? Math.max(...parents.map((v) => end(visit(v)))) +
        Math.max(0, t.start - Math.max(...parents.map(end)))
      : t.start;
    visiting.delete(t.id);
    const span = {
      ...t,
      start,
      duration: Object.hasOwn(changes, t.id) ? changes[t.id] : t.duration,
    };
    resolved.set(t.id, span);
    return span;
  }
  return source.map(visit);
}
export function SpanTimeline(p: Props) {
  const [picked, select] = createSignal<string>();
  const [hover, setHover] = createSignal<string>();
  let leaveTimer: ReturnType<typeof setTimeout> | undefined;
  const point = (id: string | undefined) => {
    clearTimeout(leaveTimer);
    setHover(id);
  };
  onCleanup(() => clearTimeout(leaveTimer));
  const [changes, update] = createSignal<Record<string, number>>({});
  const [query, search] = createSignal("");
  const [metric, setMetric] = createSignal<"time" | "tokens" | "cost">("time");
  const [zoom, setZoom] = createSignal<string[]>([]);
  const arrow = createUniqueId();
  const critical = () => p.mode === "critical",
    flame = () => p.mode === "flame",
    timing = () => p.mode === "timing",
    trace = () => p.mode === "trace";
  const data = createMemo(() =>
    p.spans.filter(
      (t) => Number.isFinite(t.start) && Number.isFinite(t.duration) && t.duration >= 0,
    ),
  );
  const [folded, fold] = createSignal<ReadonlySet<string>>(new Set());
  const hierarchy = createMemo(() => {
    const parents = new Set<string>();
    const map = new Map(data().map((s) => [s.id, s]));
    const depth = new Map<string, number>();
    const visible = data().filter((t) => {
      if (!trace()) return true;
      let parent = t.parentId;
      const seen = new Set<string>();
      if (parent) parents.add(parent);
      while (parent && map.has(parent) && !seen.has(parent)) {
        if (folded().has(parent)) return false;
        seen.add(parent);
        parent = map.get(parent)?.parentId;
      }
      depth.set(t.id, seen.size);
      return true;
    });
    return { visible, parents, depth };
  });
  function toggle(id: string) {
    const next = new Set(folded());
    if (next.has(id)) next.delete(id);
    else next.add(id);
    fold(next);
  }
  const rows = createMemo(() =>
    critical() ? scheduleSpans(data(), changes()) : trace() ? hierarchy().visible : data(),
  );
  const byId = createMemo(() => new Map(rows().map((t) => [t.id, t])));
  const active = () => byId().get(hover() ?? picked() ?? "");
  const focus = () => byId().get(zoom().at(-1) ?? "");
  const start = () => focus()?.start ?? Math.min(0, ...rows().map((t) => t.start));
  const finish = () =>
    focus() ? end(focus()!) : Math.max(0, ...(trace() ? data() : rows()).map(end));
  const duration = () => Math.max(1e-9, finish() - start());
  const last = createMemo(() =>
    Math.max(
      0,
      ...rows()
        .filter((t) => !hierarchy().parents.has(t.id))
        .map((t) => t.duration),
    ),
  );
  const key = (t: TimelineSpan) => (trace() ? t.id : (t.lane ?? t.id));
  const lanes = createMemo(() => [...new Set(rows().map(key))]);
  const lane = (t: TimelineSpan) => lanes().indexOf(key(t));
  const height = () => (flame() ? 26 : timing() ? 54 : 40);
  const center = (t: TimelineSpan) => height() * (lane(t) + 0.5);
  const path = createMemo(() => {
    const ids = new Set(
      rows()
        .filter((t) => end(t) === finish())
        .map((t) => t.id),
    );
    for (const id of ids) {
      const t = byId().get(id);
      for (const v of t?.parents ?? []) {
        const parent = byId().get(v);
        if (parent && Math.abs(end(parent) - t!.start) < 1e-6) ids.add(v);
      }
    }
    return ids;
  });
  const connections = createMemo(() =>
    rows()
      .filter((t) => !timing() || p.now === undefined || t.start <= p.now)
      .flatMap((t) =>
        (t.parents ?? []).flatMap((id) => {
          const v = byId().get(id);
          return v ? [{ from: v, to: t }] : [];
        }),
      ),
  );
  const locale = useFormatLocale();
  const current = () => byId().get(picked() ?? "");
  const value = (t: TimelineSpan) =>
    metric() === "tokens" ? (t.tokens ?? 0) : metric() === "cost" ? (t.cost ?? 0) : t.duration;
  const display = (t: TimelineSpan) =>
    metric() === "tokens"
      ? new Intl.NumberFormat(locale()).format(value(t))
      : metric() === "cost"
        ? (p.metrics?.formatCost(value(t)) ?? "")
        : p.format(
            timing() && p.now !== undefined
              ? Math.min(t.duration, Math.max(0, p.now - t.start))
              : t.duration,
          );
  const maxMetric = createMemo(() => Math.max(1e-9, ...rows().map(value)));
  const matches = (t: TimelineSpan) =>
    !query() ||
    [t.label, t.detail, t.lane].join(" ").toLowerCase().includes(query().trim().toLowerCase());
  const tint = (t: TimelineSpan) =>
    t.wait
      ? "var(--warning-text)"
      : trace()
        ? t.duration === last()
          ? hue(1)
          : hue(0)
        : critical()
          ? path().has(t.id)
            ? hue(0)
            : "var(--muted-foreground)"
          : hue(lane(t));
  const mixInk = (tone: string) => "color-mix(in oklab," + tone + " 52%,var(--foreground))";
  const detail = (t: TimelineSpan) => [t.label, display(t), t.detail].filter(Boolean).join(" · ");
  let plot!: HTMLDivElement;
  onSettled(() => {
    if (typeof ResizeObserver === "undefined" || !plot) return;
    const observer = new ResizeObserver(() => resize(plot.clientWidth));
    observer.observe(plot);
    return () => observer.disconnect();
  });
  const [width, resize] = createSignal(500);
  let drag:
    | {
        pointer: number;
        id: string;
        x: number;
        scale: number;
        initial: number;
        before: Record<string, number>;
        left: number;
        span: number;
      }
    | undefined;
  const [fixed, freeze] = createSignal<{ left: number; span: number }>();
  const pos = (n: number) =>
    (100 * (n - (fixed()?.left ?? start()))) / (fixed()?.span ?? duration());
  const shownEnd = (t: TimelineSpan) =>
    timing() && p.now !== undefined ? Math.min(p.now, end(t)) : end(t);
  const right = (t: TimelineSpan) => Math.min(100, pos(shownEnd(t)));
  const left = (t: TimelineSpan) => Math.max(0, pos(t.start));
  const change = (id: string, n: number) =>
    update((prev) => ({ ...prev, [id]: Math.max(0, Math.round(n * 100) / 100) }));
  function cancel() {
    if (drag) {
      update(drag.before);
      drag = undefined;
      freeze(undefined);
    }
  }
  function reset() {
    cancel();
    update({});
    setZoom([]);
    select(undefined);
    point(undefined);
    search("");
  }
  function begin(e: PointerEvent, t: TimelineSpan) {
    if (!critical() || !e.isPrimary || e.button !== 0 || drag) return;

    const axis = { left: start(), span: duration() };
    freeze(axis);
    drag = {
      ...axis,
      id: t.id,
      pointer: e.pointerId,
      x: e.clientX,
      scale: duration() / Math.max(1, plot.clientWidth),
      initial: t.duration,
      before: changes(),
    };
    (e.currentTarget as HTMLElement).focus({ preventScroll: true });
    plot.setPointerCapture(e.pointerId);
    select(t.id);
    point(undefined);
  }
  const ticks = () => (width() < 330 ? [0, 0.5, 1] : [0, 0.25, 0.5, 0.75, 1]);
  return (
    <section
      data-visualization={p.mode}
      aria-label={p.title}
      class="min-w-0 overflow-hidden rounded-xl bg-card text-ui-sm text-foreground border border-border/70 shadow-sm"
    >
      <header class="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
        <div class="min-w-0">
          <strong class="block font-medium text-ui">{p.title}</strong>
          <span class="text-muted-foreground tabular-nums" aria-live={timing() ? "off" : "polite"}>
            {critical() ? path().size + " / " + rows().length + " · " : ""}
            {p.format(timing() && p.now !== undefined ? p.now : finish() - start())}
          </span>
        </div>
        <Show when={flame() && p.metrics}>
          <SegmentedControl
            ariaLabel={p.title}
            size="sm"
            pill={false}
            value={metric()}
            options={(["time", "tokens", "cost"] as const).map((value) => ({
              value,
              label: p.metrics?.[value] ?? value,
            }))}
            onChange={(v) => setMetric(v)}
          />
        </Show>
        <Show when={p.reset}>
          <Button
            size="sm"
            variant="ghost"
            type="button"
            disabled={critical() ? !Object.keys(changes()).length : !focus() && !query()}
            onClick={reset}
          >
            ↺ {p.reset}
          </Button>
        </Show>
      </header>
      <Show when={flame() && p.searchLabel}>
        <div class="flex flex-wrap items-center gap-2 border-t border-border/60 px-4 py-2">
          <For each={zoom()}>
            {(id, j) => (
              <Button
                size="sm"
                variant="ghost"
                type="button"
                onClick={() => setZoom(zoom().slice(0, j() + 1))}
              >
                › {byId().get(id)?.label}
              </Button>
            )}
          </For>
          <Input
            size="sm"
            type="search"
            aria-label={p.searchLabel}
            placeholder={p.searchLabel}
            value={query()}
            onInput={(e) => search(e.currentTarget.value)}
            class="ms-auto w-36"
          />
        </div>
      </Show>
      <div
        data-plot-body=""
        class="grid border-y border-border/60"
        style={{
          "grid-template-columns": flame()
            ? "0 minmax(0,1fr)"
            : trace()
              ? "min(36%, 11rem) minmax(0,1fr)"
              : "min(31%, 10rem) minmax(0,1fr)",
        }}
      >
        <div class="min-w-0 overflow-hidden pt-7">
          <For each={lanes()}>
            {(l, j) => (
              <div
                class="flex items-center gap-2 border-t border-border/50 px-3"
                style={{
                  height: height() + "px",
                  "padding-inline-start": trace()
                    ? 8 + Math.min(3, hierarchy().depth.get(l) ?? 0) * 10 + "px"
                    : undefined,
                }}
              >
                <Show
                  when={trace() && hierarchy().parents.has(l)}
                  fallback={
                    <span
                      class="size-1.5 shrink-0 rounded-full"
                      style={{ background: trace() ? tint(byId().get(l)!) : hue(j()) }}
                    />
                  }
                >
                  <button
                    type="button"
                    class="grid size-5 shrink-0 place-items-center rounded-md hover:bg-muted focus-key:underline"
                    aria-expanded={folded().has(l) ? "false" : "true"}
                    aria-label={byId().get(l)?.label}
                    onClick={() => toggle(l)}
                  >
                    <span
                      class="motion-safe:transition-transform"
                      style={{ transform: folded().has(l) ? "none" : "rotate(90deg)" }}
                    >
                      ›
                    </span>
                  </button>
                </Show>
                <span
                  class="line-clamp-2 min-w-0 [overflow-wrap:anywhere]"
                  title={byId().get(l)?.label ?? l}
                >
                  {byId().get(l)?.label ?? l}
                </span>
              </div>
            )}
          </For>
        </div>
        <div class="min-w-0 me-4">
          <div class="relative h-7 text-ui-xs tabular-nums text-muted-foreground">
            <For each={ticks()}>
              {(f) => (
                <span
                  class="absolute top-1.5 whitespace-nowrap"
                  style={{ left: f * 100 + "%", transform: "translateX(" + -100 * f + "%)" }}
                >
                  {p.format((fixed()?.left ?? start()) + f * (fixed()?.span ?? duration()))}
                </span>
              )}
            </For>
          </div>
          <div
            ref={(el) => {
              plot = el;
            }}
            class="relative isolate overflow-hidden"
            style={{
              height: lanes().length * height() + "px",
              "background-image":
                "linear-gradient(to bottom,color-mix(in oklab, var(--border) 50%, transparent) 1px,transparent 1px)",
              "background-size": "100% " + height() + "px",
            }}
            onPointerMove={(e) => {
              if (drag && e.pointerId === drag.pointer)
                change(drag.id, drag.initial + (e.clientX - drag.x) * drag.scale);
            }}
            onPointerUp={(e) => {
              if (e.pointerId === drag?.pointer) {
                drag = undefined;
                freeze(undefined);
              }
            }}
            onPointerCancel={(e) => {
              if (e.pointerId === drag?.pointer) cancel();
            }}
            onLostPointerCapture={(e) => {
              if (e.pointerId === drag?.pointer) cancel();
            }}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                cancel();
                select(undefined);
                point(undefined);
              }
            }}
          >
            <For each={ticks()}>
              {(f) => (
                <span
                  class="pointer-events-none absolute inset-y-0 w-px bg-border/40"
                  style={{ left: f * 100 + "%" }}
                />
              )}
            </For>
            <svg
              class="pointer-events-none absolute inset-0 size-full overflow-visible"
              aria-hidden="true"
            >
              <defs>
                <marker
                  id={arrow}
                  viewBox="0 0 6 6"
                  refX="5"
                  refY="3"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto"
                >
                  <path d="M0 0L6 3L0 6" fill="context-stroke" />
                </marker>
              </defs>
              <For each={connections()}>
                {({ from: a, to: b }) => {
                  const x = () => (right(a) * width()) / 100,
                    y = () => (left(b) * width()) / 100;
                  const strong = () => critical() && path().has(a.id) && path().has(b.id);
                  const highlighted = () => active()?.id === a.id || active()?.id === b.id;
                  // Adjacent spans often share an x coordinate. Link their edges instead of looping behind the bars.
                  const link = () => {
                    const x1 = x() - Math.min(3, Math.max(0, x() - (left(a) * width()) / 100) / 2),
                      x2 = y() + Math.min(3, Math.max(0, (right(b) * width()) / 100 - y()) / 2),
                      y1 = center(a),
                      y2 = center(b);
                    if (y1 === y2) return "M" + x1 + " " + y1 + "H" + x2;
                    const dir = Math.sign(y2 - y1);
                    const half = timing() ? 16 : trace() ? 8 : 12;
                    const from = y1 + dir * half,
                      to = y2 - dir * (half + 2),
                      mid = (from + to) / 2;
                    return (
                      "M" +
                      x1 +
                      " " +
                      from +
                      " C" +
                      x1 +
                      " " +
                      mid +
                      " " +
                      x2 +
                      " " +
                      mid +
                      " " +
                      x2 +
                      " " +
                      to
                    );
                  };
                  return (
                    <path
                      d={link()}
                      fill="none"
                      stroke={highlighted() ? "var(--chart-3)" : "currentColor"}
                      stroke-dasharray={strong() ? undefined : "3 3"}
                      opacity={highlighted() ? 0.9 : strong() ? 0.48 : 0.24}
                      class="motion-safe:transition-opacity motion-safe:duration-150"
                      marker-end={"url(#" + arrow + ")"}
                    />
                  );
                }}
              </For>
            </svg>
            <For each={rows().map((t) => t.id)}>
              {(id) => {
                const t = () => byId().get(id)!;
                const color = () => tint(t());
                const dim = () =>
                  !matches(t()) || (critical() && !path().has(id) && active()?.id !== id);
                const top = () => center(t()) - (flame() ? 11 : timing() ? 16 : trace() ? 8 : 12);
                return (
                  <Show
                    when={
                      pos(end(t())) > 0 &&
                      pos(t().start) < 100 &&
                      (!timing() || p.now === undefined || p.now >= t().start)
                    }
                  >
                    <button
                      type="button"
                      aria-label={detail(t())}
                      aria-pressed={picked() === id ? "true" : "false"}
                      class="group/span absolute flex items-center overflow-hidden rounded-[5px] text-start text-ui-xs outline-none focus-key:z-20 focus-key:underline hover:z-10 motion-safe:transition-[opacity,background-color] motion-safe:duration-150"
                      style={{
                        top: top() + "px",
                        left: left(t()) + "%",
                        width: "max(4px," + Math.max(0, right(t()) - left(t())) + "%)",
                        height: (flame() ? 22 : timing() ? 32 : trace() ? 16 : 24) + "px",
                        opacity: dim() && !critical() ? 0.54 : 1,
                        color: dim() ? "var(--muted-foreground)" : mixInk(color()),
                        background: timing()
                          ? "linear-gradient(" + mix(color(), 12) + ",transparent)"
                          : mix(
                              color(),
                              active()?.id === id
                                ? 20
                                : metric() === "time"
                                  ? 10
                                  : 5 + (40 * value(t())) / maxMetric(),
                            ),
                        "box-shadow": timing()
                          ? "inset 0 1.5px " +
                            color() +
                            ", inset 1px 0 " +
                            color() +
                            ", inset -1px 0 " +
                            color()
                          : "inset 0 0 0 1px " + mix(color(), active()?.id === id ? 65 : 18),
                        cursor: critical() ? "ew-resize" : flame() ? "zoom-in" : "pointer",
                        "touch-action": critical() ? "none" : "pan-y",
                        "transition-duration": fixed() ? "0ms" : undefined,
                      }}
                      onPointerEnter={() => {
                        if (!drag) point(id);
                      }}
                      onPointerLeave={() => {
                        clearTimeout(leaveTimer);
                        leaveTimer = setTimeout(() => point(undefined), 65);
                      }}
                      onFocus={() => point(id)}
                      onBlur={() => point(undefined)}
                      onPointerDown={(e) => begin(e, t())}
                      onClick={() => {
                        select(id);
                        if (flame() && focus()?.id !== id && t().duration > 0)
                          setZoom([...zoom(), id]);
                      }}
                      onKeyDown={(e) => {
                        if (critical() && ["ArrowLeft", "ArrowRight"].includes(e.key)) {
                          e.preventDefault();
                          select(id);
                          change(
                            id,
                            t().duration +
                              (e.key === "ArrowRight" ? 1 : -1) * (e.shiftKey ? 10 : 1),
                          );
                        }
                      }}
                    >
                      <Show when={!trace() && (right(t()) - left(t())) * width() > 4250}>
                        <span class="truncate px-1.5">{t().label}</span>
                      </Show>
                      <Show when={critical() || t().running}>
                        <span
                          class="absolute end-0.5 h-2.5 w-0.5 rounded-full opacity-0 group-hover/span:opacity-100 group-focus-visible/span:opacity-100 motion-safe:transition-opacity motion-safe:duration-150"
                          style={{
                            background: color(),
                            opacity:
                              t().running || (active()?.id === id && fixed()) ? 1 : undefined,
                          }}
                        />
                      </Show>
                    </button>
                  </Show>
                );
              }}
            </For>
            <Show when={p.now !== undefined}>
              <span
                class="pointer-events-none absolute inset-y-0 w-px bg-chart-3/60"
                style={{ left: pos(p.now!) + "%" }}
              />
            </Show>
          </div>
        </div>
      </div>
      <Show when={p.hint || active() || current()}>
        <div class="flex min-h-9 items-center justify-between gap-3 px-4 py-2 text-muted-foreground tabular-nums">
          <span role="status" class="truncate">
            {active() ? detail(active()!) : (p.hint ?? "")}
          </span>
          <Show when={critical() && current()}>
            {(t) => (
              <ContinuousSlider
                class="min-w-0 max-w-[40%] accent-chart-3"

                min={0}
                max={Math.max(
                  1,
                  t().duration,
                  2 * (data().find((v) => v.id === t().id)?.duration ?? 0),
                )}
                step="any"
                value={t().duration}
                aria-label={t().label}
                onChange={(v) => change(t().id, v)}
              />
            )}
          </Show>
        </div>
      </Show>
    </section>
  );
}
