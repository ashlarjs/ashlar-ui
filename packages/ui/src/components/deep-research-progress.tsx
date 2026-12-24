import { cn } from "../lib/utils";
import { Button } from "./button";
import { createSignal, createMemo, Show, For, onCleanup } from "solid-js";
import type { JSX } from "@solidjs/web";

export type DeepResearchProgressProps = {
  question: string;
  status: "researching" | "complete" | "stopped" | "error";
  activity?: string;
  sources: Array<{
    id: string;
    title: string;
    domain: string;
    snippet?: string;
    status: "queued" | "reading" | "cited" | "discarded";
    sectionIds: string[];
  }>;
  sections: Array<{
    id: string;
    title: string;
    status: "pending" | "writing" | "complete";
    content: string;
    progress?: number;
  }>;
  selectedSourceId?: string | null;
  selectedSectionId?: string | null;
  onSelectSource?: (id: string | null) => void;
  onSelectSection?: (id: string | null) => void;
  labels: {
    status: Record<"researching" | "complete" | "stopped" | "error", string>;
    sourceStatus: Record<"queued" | "reading" | "cited" | "discarded", string>;
    sectionStatus: Record<"pending" | "writing" | "complete", string>;
    sourcesHeading: string;
    reportHeading: string;
    pendingSection: string;
    clearSelection: string;
    emptySources: string;
    graphLabel: string;
  };
  class?: string;
};

type RectMap = {
  w: number;
  h: number;
  src: Record<string, [number, number]>;
  sec: Record<string, [number, number]>;
};

export function DeepResearchProgress(props: DeepResearchProgressProps): JSX.Element {
  const [hovered, setHovered] = createSignal<{ kind: "src" | "sec"; id: string } | null>(null);
  const [localLock, setLocalLock] = createSignal<{ kind: "src" | "sec"; id: string } | null>(null);
  const [rects, setRects] = createSignal<RectMap>({ w: 0, h: 0, src: {}, sec: {} });

  let wrapEl: HTMLDivElement | undefined;
  const srcEls = new Map<string, HTMLElement>();
  const secEls = new Map<string, HTMLElement>();

  const measure = () => {
    if (!wrapEl) return;
    const wr = wrapEl.getBoundingClientRect();
    if (wr.width <= 0 || wr.height <= 0) return;
    const src: Record<string, [number, number]> = {};
    const sec: Record<string, [number, number]> = {};
    srcEls.forEach((el, id) => {
      const r = el.getBoundingClientRect();
      src[id] = [r.right - wr.left, r.top + r.height / 2 - wr.top];
    });
    secEls.forEach((el, id) => {
      const r = el.getBoundingClientRect();
      sec[id] = [r.left - wr.left, r.top + r.height / 2 - wr.top];
    });
    setRects({ w: wr.width, h: wr.height, src, sec });
  };

  const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(measure) : null;
  onCleanup(() => ro?.disconnect());

  const bindEl = (map: Map<string, HTMLElement>, id: string) => {
    onCleanup(() => {
      const el = map.get(id);
      if (el) ro?.unobserve(el);
      map.delete(id);
      queueMicrotask(measure);
    });
    return (el: HTMLElement) => {
      map.set(id, el);
      ro?.observe(el);
      queueMicrotask(measure);
    };
  };

  const lock = createMemo<{ kind: "src" | "sec"; id: string } | null>(() => {
    if (props.selectedSourceId) return { kind: "src", id: props.selectedSourceId };
    if (props.selectedSectionId) return { kind: "sec", id: props.selectedSectionId };
    return localLock();
  });
  const focusNode = createMemo(() => hovered() ?? lock());
  const srcIndex = createMemo(() => new Map(props.sources.map((s, i) => [s.id, i + 1])));
  const secTitle = createMemo(() => new Map(props.sections.map((s) => [s.id, s.title])));
  const secFeeders = createMemo(() => {
    const map = new Map<string, string[]>();
    for (const s of props.sources)
      for (const sid of s.sectionIds) map.set(sid, [...(map.get(sid) ?? []), s.id]);
    return map;
  });
  const doneCount = createMemo(() => props.sections.filter((s) => s.status === "complete").length);

  const edges = createMemo(() => {
    const r = rects();
    const act = focusNode();
    const list: Array<{
      key: string;
      d: string;
      x1: number;
      y1: number;
      x2: number;
      y2: number;
      hot: boolean;
      dim: boolean;
      live: boolean;
    }> = [];
    for (const src of props.sources) {
      const p1 = r.src[src.id];
      if (!p1) continue;
      for (const sid of src.sectionIds) {
        const p2 = r.sec[sid];
        if (!p2 || p2[0] <= p1[0] + 6) continue;
        const cx = (p1[0] + p2[0]) / 2;
        const hot =
          act !== null &&
          ((act.kind === "src" && act.id === src.id) || (act.kind === "sec" && act.id === sid));
        const live =
          src.status === "reading" ||
          props.sections.some((s) => s.id === sid && s.status === "writing");
        list.push({
          key: `${src.id}:${sid}`,
          d: `M ${p1[0]} ${p1[1]} C ${cx} ${p1[1]}, ${cx} ${p2[1]}, ${p2[0]} ${p2[1]}`,
          x1: p1[0],
          y1: p1[1],
          x2: p2[0],
          y2: p2[1],
          hot,
          dim: act !== null && !hot,
          live,
        });
      }
    }
    return list;
  });

  const toggle = (kind: "src" | "sec", id: string) => {
    const cur = lock();
    const next = cur && cur.kind === kind && cur.id === id ? null : { kind, id };
    setLocalLock(next);
    props.onSelectSource?.(next?.kind === "src" ? next.id : null);
    props.onSelectSection?.(next?.kind === "sec" ? next.id : null);
  };

  const isSrcRelated = (id: string) => {
    const act = focusNode();
    if (!act) return true;
    return act.kind === "src" ? act.id === id : (secFeeders().get(act.id)?.includes(id) ?? false);
  };
  const isSecRelated = (id: string) => {
    const act = focusNode();
    if (!act) return true;
    return act.kind === "sec"
      ? act.id === id
      : (props.sources.find((s) => s.id === act.id)?.sectionIds.includes(id) ?? false);
  };

  const tone = (st: string) =>
    st === "complete" || st === "cited"
      ? "text-success-text"
      : st === "error" || st === "discarded"
        ? "text-destructive-text"
        : "text-muted-foreground";

  return (
    <section
      data-slot="deep-research-progress"
      data-visualization=""
      class={cn(
        "rounded-xl border border-border/60 bg-card shadow-sm p-3 sm:p-4 text-foreground",
        props.class,
      )}
      onKeyDown={(e) => {
        if (e.key === "Escape" && lock()) toggle(lock()!.kind, lock()!.id);
      }}
    >
      <header class="flex flex-wrap items-start justify-between gap-2 pb-3 border-b border-border">
        <div class="min-w-0 flex-1">
          <p class="text-ui font-medium text-foreground leading-snug">{props.question}</p>
          <Show when={props.activity}>
            {(act) => <p class="text-ui-sm text-muted-foreground mt-0.5 truncate">{act()}</p>}
          </Show>
        </div>
        <div class="flex items-center gap-2 shrink-0 text-ui-sm tabular-nums">
          <span class={`font-medium ${tone(props.status)}`}>
            {props.labels.status[props.status]}
          </span>
          <span class="text-muted-foreground">
            {props.sources.length} · {doneCount()}/{props.sections.length}
          </span>
          <Show when={lock()}>
            <Button
              size="sm"
              variant="ghost"
              type="button"
              onClick={() => toggle(lock()!.kind, lock()!.id)}
            >
              {props.labels.clearSelection}
            </Button>
          </Show>
        </div>
      </header>
      <div
        ref={(el) => {
          wrapEl = el;
          ro?.observe(el);
          queueMicrotask(measure);
        }}
        class="relative mt-3 grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,0.9fr)_minmax(0,1.25fr)] sm:gap-12 items-start"
      >
        <Show when={edges().length > 0 && rects().w > 0}>
          <svg
            class="hidden sm:block pointer-events-none absolute inset-0 w-full h-full overflow-visible"
            viewBox={`0 0 ${rects().w} ${rects().h}`}
            aria-label={props.labels.graphLabel}
          >
            <For each={edges()}>
              {(e) => (
                <g
                  class={`transition-opacity duration-150 motion-reduce:transition-none ${e.hot ? "text-foreground opacity-95" : e.dim ? "text-muted-foreground opacity-15" : "text-muted-foreground opacity-45"}`}
                >
                  <path
                    d={e.d}
                    fill="none"
                    stroke="currentColor"
                    stroke-width={e.hot ? "2" : "1.25"}
                    stroke-linecap="round"
                    stroke-dasharray={e.live ? "4 3" : undefined}
                  />
                  <circle cx={e.x1} cy={e.y1} r={e.hot ? "3" : "2"} fill="currentColor" />
                  <circle cx={e.x2} cy={e.y2} r={e.hot ? "3" : "2"} fill="currentColor" />
                </g>
              )}
            </For>
          </svg>
        </Show>
        <div class="relative z-10 flex flex-col gap-2">
          <div class="flex items-center justify-between text-ui-sm text-muted-foreground px-0.5">
            <span>{props.labels.sourcesHeading}</span>
            <span class="tabular-nums">{props.sources.length}</span>
          </div>
          <Show
            when={props.sources.length > 0}
            fallback={
              <p class="rounded-lg bg-muted p-3 text-ui-sm text-muted-foreground">
                {props.labels.emptySources}
              </p>
            }
          >
            <For each={props.sources}>
              {(src, i) => {
                const ref = bindEl(srcEls, src.id);
                return (
                  <button
                    type="button"
                    ref={ref}
                    aria-pressed={
                      lock()?.kind === "src" && lock()?.id === src.id ? "true" : "false"
                    }
                    onMouseEnter={() => setHovered({ kind: "src", id: src.id })}
                    onMouseLeave={() => setHovered(null)}
                    onFocus={() => setHovered({ kind: "src", id: src.id })}
                    onBlur={() => setHovered(null)}
                    onClick={() => toggle("src", src.id)}
                    class={`group relative w-full text-left rounded-lg border px-2.5 py-2 transition-opacity duration-150 motion-reduce:transition-none focus:outline-none focus-key:underline ${lock()?.kind === "src" && lock()?.id === src.id ? "border-foreground bg-muted" : "border-border bg-muted/50 hover:bg-muted"} ${isSrcRelated(src.id) ? "opacity-100" : "opacity-45"}`}
                  >
                    <div class="flex items-baseline justify-between gap-2">
                      <span class="text-ui-sm font-medium text-foreground truncate">
                        <span class="text-muted-foreground tabular-nums mr-1.5">[{i() + 1}]</span>
                        {src.title}
                      </span>
                      <span class={`text-ui-sm shrink-0 ${tone(src.status)}`}>
                        {props.labels.sourceStatus[src.status]}
                      </span>
                    </div>
                    <p class="text-ui-sm text-muted-foreground truncate mt-0.5">{src.domain}</p>
                    <Show when={src.snippet}>
                      {(sn) => (
                        <p class="text-ui-sm text-muted-foreground line-clamp-2 mt-1">{sn()}</p>
                      )}
                    </Show>
                    <Show when={src.sectionIds.length > 0}>
                      <div class="mt-1.5 flex flex-wrap gap-1 sm:hidden">
                        <For each={src.sectionIds}>
                          {(sid) => (
                            <span class="rounded bg-card border border-border px-1.5 py-0.5 text-ui-sm text-muted-foreground">
                              {secTitle().get(sid) ?? sid}
                            </span>
                          )}
                        </For>
                      </div>
                    </Show>
                  </button>
                );
              }}
            </For>
          </Show>
        </div>
        <div class="relative z-10 flex flex-col gap-2">
          <div class="flex items-center justify-between text-ui-sm text-muted-foreground px-0.5">
            <span>{props.labels.reportHeading}</span>
            <span class="tabular-nums">
              {doneCount()}/{props.sections.length}
            </span>
          </div>
          <For each={props.sections}>
            {(sec, i) => {
              const ref = bindEl(secEls, sec.id);
              return (
                <button
                  type="button"
                  ref={ref}
                  aria-pressed={lock()?.kind === "sec" && lock()?.id === sec.id ? "true" : "false"}
                  onMouseEnter={() => setHovered({ kind: "sec", id: sec.id })}
                  onMouseLeave={() => setHovered(null)}
                  onFocus={() => setHovered({ kind: "sec", id: sec.id })}
                  onBlur={() => setHovered(null)}
                  onClick={() => toggle("sec", sec.id)}
                  class={`relative w-full text-left rounded-lg border px-3 py-2.5 transition-opacity duration-150 motion-reduce:transition-none focus:outline-none focus-key:underline ${lock()?.kind === "sec" && lock()?.id === sec.id ? "border-foreground bg-muted" : "border-border bg-card hover:bg-muted/40"} ${isSecRelated(sec.id) ? "opacity-100" : "opacity-45"}`}
                >
                  <div class="flex items-baseline justify-between gap-2">
                    <span class="text-ui font-medium text-foreground">
                      <span class="text-muted-foreground tabular-nums mr-1.5">{i() + 1}.</span>
                      {sec.title}
                    </span>
                    <span class={`text-ui-sm shrink-0 ${tone(sec.status)}`}>
                      {props.labels.sectionStatus[sec.status]}
                    </span>
                  </div>
                  <p
                    class={`mt-1 text-ui-sm leading-relaxed ${sec.content ? "text-foreground" : "text-muted-foreground"}`}
                  >
                    {sec.content || props.labels.pendingSection}
                  </p>
                  <Show when={sec.status === "writing" && sec.progress !== undefined}>
                    <div class="mt-2 h-1 w-full rounded bg-muted overflow-hidden">
                      <div
                        class="h-full bg-primary transition-all duration-200 motion-reduce:transition-none"
                        style={{ width: `${Math.min(100, Math.max(4, sec.progress ?? 0))}%` }}
                      />
                    </div>
                  </Show>
                  <Show when={(secFeeders().get(sec.id)?.length ?? 0) > 0}>
                    <div class="mt-2 flex flex-wrap gap-1">
                      <For each={secFeeders().get(sec.id) ?? []}>
                        {(sid) => (
                          <span class="rounded bg-muted px-1.5 py-0.5 text-ui-sm text-muted-foreground tabular-nums">
                            [{srcIndex().get(sid) ?? "?"}]
                          </span>
                        )}
                      </For>
                    </div>
                  </Show>
                </button>
              );
            }}
          </For>
        </div>
      </div>
    </section>
  );
}
