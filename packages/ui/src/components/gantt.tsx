import type { JSX } from "@solidjs/web";
import { For, Show, createMemo, createSignal, createUniqueId, onSettled, untrack } from "solid-js";
import { ChevronRightIcon } from "../icons";
import { DAY, addDays, addMonths, diffDays, minutesOfDay, startOfDay, startOfMonth, startOfWeek } from "../lib/dates";
import { tintStyle } from "../lib/tint";
import { cn } from "../lib/utils";
import { Button } from "./button";
import { SegmentedControl } from "./segmented-control";
import { useFormatLocale, useLabels } from "./locale-provider";
import type { UiMessages } from "./locale-provider";

/*
 * A Gantt chart: a task tree beside a timeline of bars, with dependency arrows between them.
 *
 * Pointer: drag a bar to move it, drag either end to change its dates (both snap to whole days).
 * Parent rows show the span of their children and fold away. The divider between tree and
 * timeline drags (or takes Left/Right from the keyboard) to resize the tree.
 * Keyboard: bars are buttons; Alt + Left/Right moves a task a day, Alt + Shift + Left/Right
 * changes its end. Every change is announced.
 *
 *   <Gantt tasks={tasks()} onTasksChange={setTasks} />
 *
 * `end` is when a task finishes: a task on June 3 alone runs from June 3 to June 4.
 */

export type GanttTask = {
  id: string;
  name: string;
  start: Date;
  /** When the task finishes (exclusive). Ignored for milestones. */
  end: Date;
  /** 0–1, drawn as a fill inside the bar. */
  progress?: number;
  /** Nest under another task. Parents span their children and cannot be dragged. */
  parentId?: string;
  /** Tasks that must finish before this one starts; drawn as arrows. */
  dependencies?: string[];
  /** 1–8 for the chart palette, or any CSS colour. Default 1. */
  color?: number | string;
  /** A single point in time, drawn as a diamond at `start`. */
  milestone?: boolean;
};

export type GanttZoom = "day" | "week" | "month" | "quarter";

export type GanttTaskChange<T> = { task: T; start: Date; end: Date };

export type GanttProps<T extends GanttTask> = {
  tasks?: T[];
  defaultTasks?: T[];
  onTasksChange?: (tasks: T[]) => void;
  onTaskChange?: (change: GanttTaskChange<T>) => void;
  onTaskClick?: (task: T, element: HTMLElement) => void;
  zoom?: GanttZoom;
  defaultZoom?: GanttZoom;
  onZoomChange?: (zoom: GanttZoom) => void;
  /** Zoom levels offered in the toolbar. Default all four. */
  zooms?: GanttZoom[];
  /** Width of the task tree in px. Default 260. */
  defaultListWidth?: number;
  /** Where the timeline opens: around today, or at the first task. Default "today". */
  scrollTo?: "today" | "start";
  /** Row height in px. Default 36. */
  rowHeight?: number;
  /** 0 = Sunday … 6 = Saturday, for week ticks. Default 1. */
  weekStartsOn?: number;
  locale?: string;
  readOnly?: boolean;
  /** Heading of the tree column. Default "Task". */
  listTitle?: JSX.Element;
  /** Extra controls at the start of the toolbar. */
  toolbarStart?: JSX.Element;
  /** Accessible name. Default "Gantt chart". */
  label?: string;
  /** Words for this chart, on top of the LocaleProvider's. */
  labels?: Partial<UiMessages["gantt"]>;
  class?: string;
};

const PX_PER_DAY: Record<GanttZoom, number> = { day: 40, week: 18, month: 4.5, quarter: 1.6 };
const PAD_DAYS: Record<GanttZoom, number> = { day: 4, week: 10, month: 30, quarter: 90 };
const HEADER = 52;
const DRAG_START = 4;

type Row<T> = { task: T; depth: number; hasChildren: boolean; start: Date; end: Date };
type Draft = { id: string; start: Date; end: Date };

export function Gantt<T extends GanttTask>(props: GanttProps<T>) {
  const [own, setOwn] = createSignal<T[]>(untrack(() => props.defaultTasks ?? []), { ownedWrite: true });
  const [ownZoom, setOwnZoom] = createSignal<GanttZoom>(untrack(() => props.defaultZoom ?? "week"), { ownedWrite: true });
  const [listW, setListW] = createSignal(untrack(() => props.defaultListWidth ?? 260), { ownedWrite: true });
  const [collapsed, setCollapsed] = createSignal<Set<string>>(new Set(), { ownedWrite: true });
  const [draft, setDraft] = createSignal<Draft | null>(null, { ownedWrite: true });
  const [hover, setHover] = createSignal<string | null>(null, { ownedWrite: true });
  const [mounted, setMounted] = createSignal(false, { ownedWrite: true });
  const [announcement, setAnnouncement] = createSignal("");
  const instructions = createUniqueId();
  let scroller!: HTMLDivElement;
  let suppressClick = false;

  const tasks = createMemo(() => props.tasks ?? own());
  const zoom = createMemo(() => props.zoom ?? ownZoom());
  const px = () => PX_PER_DAY[zoom()];
  const rowH = () => props.rowHeight ?? 36;
  const locale = useFormatLocale(() => props.locale);
  const labels = useLabels("gantt", () => props.labels);
  const fmt = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale(), o);
  const editable = () => !props.readOnly;

  onSettled(() => {
    setMounted(true);
    if (props.scrollTo === "start") {
      const first = tree().all.length ? Math.min(...tree().all.map((r) => +r.start)) : Date.now();
      scroller.scrollLeft = Math.max(0, xOf(new Date(first)) - 24);
    } else scrollToToday("auto");
  });

  const setZoom = (z: GanttZoom) => {
    const center = scroller ? dateAtX(scroller.scrollLeft + (scroller.clientWidth - listW()) / 2) : null;
    if (props.zoom === undefined) setOwnZoom(z);
    props.onZoomChange?.(z);
    // Keep the date in the middle of the timeline where it was.
    if (center) queueMicrotask(() => (scroller.scrollLeft = Math.max(0, xOf(center) - (scroller.clientWidth - listW()) / 2)));
  };

  /** Tasks with the drag in progress applied. */
  const shown = createMemo(() => {
    const d = draft();
    if (!d) return tasks();
    return tasks().map((t) => (t.id === d.id ? ({ ...t, start: d.start, end: d.end } as T) : t));
  });

  /** Tree order, with parents spanning their children. */
  const tree = createMemo(() => {
    const list = shown();
    const ids = new Set(list.map((t) => t.id));
    const kids = new Map<string | undefined, T[]>();
    for (const t of list) {
      const parent = t.parentId && ids.has(t.parentId) ? t.parentId : undefined;
      const k = kids.get(parent);
      if (k) k.push(t);
      else kids.set(parent, [t]);
    }
    const span = new Map<string, { start: Date; end: Date }>();
    const measure = (t: T): { start: Date; end: Date } => {
      const children = kids.get(t.id);
      if (!children?.length) {
        const s = { start: t.start, end: t.milestone ? t.start : t.end };
        span.set(t.id, s);
        return s;
      }
      let start = Infinity;
      let end = -Infinity;
      for (const c of children) {
        const s = measure(c);
        start = Math.min(start, +s.start);
        end = Math.max(end, +s.end);
      }
      const s = { start: new Date(start), end: new Date(end) };
      span.set(t.id, s);
      return s;
    };
    const rows: Row<T>[] = [];
    const all: Row<T>[] = [];
    const walk = (parent: string | undefined, depth: number, hidden: boolean) => {
      for (const t of kids.get(parent) ?? []) {
        const s = span.get(t.id) ?? measure(t);
        const row = { task: t, depth, hasChildren: !!kids.get(t.id)?.length, start: s.start, end: s.end };
        all.push(row);
        if (!hidden) rows.push(row);
        walk(t.id, depth + 1, hidden || collapsed().has(t.id));
      }
    };
    for (const t of kids.get(undefined) ?? []) measure(t);
    walk(undefined, 0, false);
    return { rows, all };
  });
  const rows = () => tree().rows;
  const rowIndex = createMemo(() => new Map(rows().map((r, i) => [r.task.id, i])));

  /* time axis --------------------------------------------------------------------------------- */

  const range = createMemo(() => {
    const all = tree().all;
    const today = startOfDay(new Date());
    let lo = all.length ? Math.min(...all.map((r) => +r.start)) : +today;
    let hi = all.length ? Math.max(...all.map((r) => +r.end)) : +today;
    lo = Math.min(lo, +today);
    hi = Math.max(hi, +today);
    const pad = PAD_DAYS[zoom()];
    const z = zoom();
    let from = addDays(startOfDay(new Date(lo)), -pad);
    from = z === "day" || z === "week" ? startOfWeek(from, props.weekStartsOn ?? 1) : z === "month" ? startOfMonth(from) : new Date(from.getFullYear(), Math.floor(from.getMonth() / 3) * 3, 1);
    const to = addDays(startOfDay(new Date(hi)), pad);
    return { from, to, days: diffDays(from, to) + 1 };
  });
  const xOf = (d: Date) => (diffDays(range().from, d) + minutesOfDay(d) / 1440) * px();
  const dateAtX = (x: number) => addDays(range().from, Math.floor(x / px()));
  const width = () => range().days * px();

  type Tick = { x: number; w: number; label: string; title: string };
  const ticks = createMemo(() => {
    const { from, to } = range();
    const z = zoom();
    const top: Tick[] = [];
    const bottom: Tick[] = [];
    const push = (list: Tick[], a: Date, b: Date, label: string, title: string) => {
      const x = Math.max(0, xOf(a));
      list.push({ x, w: Math.min(width(), xOf(b)) - x, label, title });
    };
    // Top row: months for day/week zoom, years otherwise.
    if (z === "day" || z === "week") {
      for (let m = startOfMonth(from); m <= to; m = addMonths(m, 1)) push(top, m, addMonths(m, 1), fmt({ month: "long", year: "numeric" }).format(m), "");
    } else {
      for (let y = new Date(from.getFullYear(), 0, 1); y <= to; y = new Date(y.getFullYear() + 1, 0, 1))
        push(top, y, new Date(y.getFullYear() + 1, 0, 1), String(y.getFullYear()), "");
    }
    if (z === "day") {
      for (let d = from; d <= to; d = addDays(d, 1)) push(bottom, d, addDays(d, 1), String(d.getDate()), fmt({ weekday: "long", month: "long", day: "numeric" }).format(d));
    } else if (z === "week") {
      for (let d = from; d <= to; d = addDays(d, 7)) push(bottom, d, addDays(d, 7), String(d.getDate()), labels().weekOf(fmt({ month: "long", day: "numeric" }).format(d)));
    } else if (z === "month") {
      for (let m = startOfMonth(from); m <= to; m = addMonths(m, 1)) push(bottom, m, addMonths(m, 1), fmt({ month: "short" }).format(m), fmt({ month: "long", year: "numeric" }).format(m));
    } else {
      for (let q = from; q <= to; q = addMonths(q, 3)) push(bottom, q, addMonths(q, 3), labels().quarterShort(Math.floor(q.getMonth() / 3) + 1), labels().quarterLong(Math.floor(q.getMonth() / 3) + 1, q.getFullYear()));
    }
    return { top, bottom };
  });
  const weekends = createMemo(() => {
    if (zoom() !== "day") return [];
    const out: number[] = [];
    for (let d = range().from, i = 0; d <= range().to; d = addDays(d, 1), i++) if (d.getDay() === 0 || d.getDay() === 6) out.push(i * px());
    return out;
  });
  const todayX = () => (mounted() ? xOf(new Date()) : -1);

  const scrollToToday = (behavior: ScrollBehavior = "smooth") => {
    if (!scroller) return;
    const visible = scroller.clientWidth - listW();
    scroller.scrollTo({ left: Math.max(0, xOf(new Date()) - visible / 3), behavior });
  };

  /* changes ---------------------------------------------------------------------------------- */

  const dateLabel = (d: Date) => fmt({ month: "short", day: "numeric" }).format(d);
  const daysOf = (r: { start: Date; end: Date }) => Math.max(0, Math.round((+r.end - +r.start) / DAY));

  const commit = (id: string, start: Date, end: Date) => {
    const task = tasks().find((t) => t.id === id);
    if (!task || (+task.start === +start && +task.end === +end)) return false;
    const next = tasks().map((t) => (t.id === id ? ({ ...t, start, end } as T) : t));
    if (props.tasks === undefined) setOwn(next);
    props.onTasksChange?.(next);
    props.onTaskChange?.({ task, start, end });
    setAnnouncement(
      task.milestone ? labels().moved(task.name, dateLabel(start)) : labels().span(task.name, dateLabel(start), dateLabel(addDays(end, -1)), daysOf({ start, end })),
    );
    return true;
  };

  const drag = (task: T, e: PointerEvent, mode: "move" | "start" | "end") => {
    if (!editable() || e.button !== 0) return;
    if (mode !== "move") e.stopPropagation();
    const sx = e.clientX;
    const sy = e.clientY;
    const scroll0 = scroller.scrollLeft;
    let started = false;
    const move = (ev: PointerEvent) => {
      if (!started) {
        if (Math.hypot(ev.clientX - sx, ev.clientY - sy) < DRAG_START) return;
        started = true;
        scroller.setAttribute("data-dragging", "");
      }
      const days = Math.round((ev.clientX - sx + scroller.scrollLeft - scroll0) / px());
      let start = task.start;
      let end = task.end;
      if (mode === "move" || task.milestone) {
        start = addDays(task.start, days);
        end = addDays(task.end, days);
      } else if (mode === "start") {
        start = addDays(task.start, days);
        if (+start > +addDays(end, -1)) start = addDays(end, -1);
      } else {
        end = addDays(task.end, days);
        if (+end < +addDays(start, 1)) end = addDays(start, 1);
      }
      setDraft({ id: task.id, start, end });
      // Follow the pointer near the timeline's edges.
      const r = scroller.getBoundingClientRect();
      if (ev.clientX > r.right - 32) scroller.scrollLeft += 12;
      else if (ev.clientX < r.left + listW() + 32) scroller.scrollLeft -= 12;
    };
    const stop = (cancel: boolean) => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", onCancel);
      window.removeEventListener("keydown", key, true);
      scroller.removeAttribute("data-dragging");
      const d = draft();
      setDraft(null);
      if (!started) return;
      suppressClick = true;
      setTimeout(() => (suppressClick = false), 0);
      if (!cancel && d) commit(task.id, d.start, d.end);
    };
    const up = () => stop(false);
    const onCancel = () => stop(true);
    const key = (ev: KeyboardEvent) => {
      if (ev.key === "Escape" && started) {
        ev.preventDefault();
        ev.stopPropagation();
        stop(true);
      }
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", onCancel);
    window.addEventListener("keydown", key, true);
  };

  const onBarKey = (task: T, e: KeyboardEvent) => {
    if (!e.altKey || !editable() || (e.key !== "ArrowLeft" && e.key !== "ArrowRight")) return;
    e.preventDefault();
    const rtl = getComputedStyle(scroller).direction === "rtl";
    const by = (e.key === "ArrowLeft") !== rtl ? -1 : 1;
    let start = task.start;
    let end = task.end;
    if (e.shiftKey && !task.milestone) {
      end = addDays(end, by);
      if (+end < +addDays(start, 1)) return;
    } else {
      start = addDays(start, by);
      end = addDays(end, by);
    }
    if (commit(task.id, start, end))
      queueMicrotask(() => scroller.querySelector<HTMLElement>(`[data-task-bar="${CSS.escape(task.id)}"]`)?.focus());
  };

  const toggle = (id: string) =>
    setCollapsed((s) => {
      const next = new Set(s);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  /* divider ---------------------------------------------------------------------------------- */

  const MIN_LIST = 140;
  const MAX_LIST = 520;
  const resizeList = (e: PointerEvent) => {
    if (e.button !== 0) return;
    e.preventDefault();
    const sx = e.clientX;
    const w0 = listW();
    const rtl = getComputedStyle(scroller).direction === "rtl";
    const move = (ev: PointerEvent) => setListW(Math.min(MAX_LIST, Math.max(MIN_LIST, w0 + (ev.clientX - sx) * (rtl ? -1 : 1))));
    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };

  /* dependencies ----------------------------------------------------------------------------- */

  const links = createMemo(() => {
    const byId = new Map(tree().all.map((r) => [r.task.id, r]));
    const out: { id: string; d: string; active: boolean }[] = [];
    const h = rowH();
    for (const r of rows()) {
      for (const dep of r.task.dependencies ?? []) {
        const from = byId.get(dep);
        const fi = rowIndex().get(dep);
        const ti = rowIndex().get(r.task.id);
        if (!from || fi === undefined || ti === undefined) continue;
        const x1 = xOf(from.task.milestone ? from.start : from.end) + (from.task.milestone ? 7 : 0);
        const y1 = fi * h + h / 2;
        const x2 = xOf(r.start) - (r.task.milestone ? 7 : 0);
        const y2 = ti * h + h / 2;
        const down = y2 >= y1 ? 1 : -1;
        let d: string;
        if (x2 - x1 >= 16) {
          const mx = x1 + 8;
          d = `M${x1},${y1} H${mx} V${y2} H${x2 - 2}`;
        } else {
          const midY = y1 + (down * h) / 2;
          d = `M${x1},${y1} H${x1 + 8} V${midY} H${x2 - 10} V${y2} H${x2 - 2}`;
        }
        out.push({ id: `${dep}>${r.task.id}`, d, active: hover() === dep || hover() === r.task.id });
      }
    }
    return out;
  });

  /* render ----------------------------------------------------------------------------------- */

  const marker = createUniqueId();
  const bodyH = () => rows().length * rowH();

  return (
    <div
      data-slot="gantt"
      data-zoom={zoom()}
      role="region"
      aria-label={props.label ?? labels().label}
      class={cn("flex min-h-0 flex-col overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-raised", props.class)}
    >
      <p id={instructions} class="sr-only">
        {labels().instructions}
      </p>
      <div data-slot="gantt-toolbar" class="flex shrink-0 flex-wrap items-center gap-2 border-b border-border-subtle p-2">
        {props.toolbarStart}
        <Button variant="secondary" size="sm" onClick={() => scrollToToday()}>
          {labels().today}
        </Button>
        <Show when={(props.zooms ?? ["day", "week", "month", "quarter"]).length > 1}>
          <SegmentedControl
            size="sm"
            class="ms-auto"
            ariaLabel={labels().zoom}
            value={zoom()}
            onChange={(z) => z && setZoom(z as GanttZoom)}
            options={(props.zooms ?? (["day", "week", "month", "quarter"] as GanttZoom[])).map((z) => ({ value: z, label: labels()[z] }))}
          />
        </Show>
      </div>
      <div
        ref={scroller}
        data-slot="gantt-scroller"
        class="relative min-h-0 flex-1 overflow-auto overscroll-contain data-dragging:cursor-grabbing data-dragging:select-none"
      >
        <div class="relative" style={{ width: `${listW() + width()}px`, "min-height": "100%" }}>
          {/* header */}
          <div class="sticky top-0 z-40 flex bg-card" style={{ height: `${HEADER}px` }}>
            <div
              class="sticky start-0 z-50 flex shrink-0 items-end border-e border-b border-border-subtle bg-card px-3 pb-2 text-ui-xs font-medium text-muted-foreground"
              style={{ width: `${listW()}px` }}
            >
              <span class="min-w-0 flex-1 truncate">{props.listTitle ?? labels().task}</span>
              <span class="w-14 shrink-0 text-end">{labels().start}</span>
              <span class="w-10 shrink-0 text-end">{labels().days}</span>
            </div>
            <div class="relative shrink-0 border-b border-border-subtle" style={{ width: `${width()}px` }} aria-hidden="true">
              <For each={ticks().top} keyed={(t) => t.x}>
                {(t) => (
                  <div class="absolute top-0 h-6 border-s border-border-subtle pt-1 text-ui-xs font-medium whitespace-nowrap" style={{ left: `${t().x}px`, width: `${t().w}px` }}>
                    {/* Pinned just past the task list while its period is in view. */}
                    <span class="sticky inline-block max-w-full truncate px-2 align-top" style={{ "inset-inline-start": `${listW()}px` }}>
                      {t().label}
                    </span>
                  </div>
                )}
              </For>
              <For each={ticks().bottom} keyed={(t) => t.x}>
                {(t) => (
                  <div
                    title={t().title}
                    class="absolute bottom-0 flex h-6 items-center justify-center overflow-hidden border-s border-border-subtle text-ui-2xs text-muted-foreground tabular-nums"
                    style={{ left: `${t().x}px`, width: `${t().w}px` }}
                  >
                    {t().w >= 16 ? t().label : ""}
                  </div>
                )}
              </For>
            </div>
          </div>

          {/* body */}
          <div class="relative flex" style={{ height: `${bodyH()}px` }}>
            <ul
              aria-label={labels().tasks}
              class="sticky start-0 z-30 shrink-0 border-e border-border-subtle bg-card"
              style={{ width: `${listW()}px` }}
            >
              <For each={rows()} keyed={(r) => r.task.id}>
                {(row) => (
                  <li
                    data-row-hover={hover() === row().task.id ? "" : undefined}
                    class="flex items-center gap-1 border-b border-border-subtle pe-3 text-ui data-row-hover:bg-muted/60"
                    style={{ height: `${rowH()}px`, "padding-inline-start": `${8 + row().depth * 16}px` }}
                    onPointerEnter={() => setHover(row().task.id)}
                    onPointerLeave={() => setHover(null)}
                  >
                    <Show when={row().hasChildren} fallback={<span class="w-5 shrink-0" />}>
                      <button
                        type="button"
                        aria-expanded={collapsed().has(row().task.id) ? "false" : "true"}
                        aria-label={(collapsed().has(row().task.id) ? labels().expand : labels().collapse)(row().task.name)}
                        class="inline-flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-key:focus-border"
                        onClick={() => void toggle(row().task.id)}
                      >
                        <ChevronRightIcon class={cn("size-3.5 transition-transform duration-quick rtl:-scale-x-100", !collapsed().has(row().task.id) && "rotate-90")} />
                      </button>
                    </Show>
                    <span class={cn("min-w-0 flex-1 truncate", row().hasChildren && "font-medium")}>{row().task.name}</span>
                    <span class="w-14 shrink-0 text-end text-ui-sm text-muted-foreground tabular-nums">{dateLabel(row().start)}</span>
                    <span class="w-10 shrink-0 text-end text-ui-sm text-muted-foreground tabular-nums">{row().task.milestone ? "—" : daysOf(row())}</span>
                  </li>
                )}
              </For>
              <div
                role="separator"
                aria-orientation="vertical"
                aria-label={labels().resizeList}
                aria-valuenow={Math.round(listW())}
                aria-valuemin={MIN_LIST}
                aria-valuemax={MAX_LIST}
                tabindex={0}
                class="absolute inset-y-0 -end-1 z-10 w-2 cursor-col-resize touch-none outline-none after:absolute after:inset-y-0 after:start-1/2 after:w-px after:bg-transparent hover:after:bg-border focus-key:after:w-0.5 focus-key:after:bg-focus"
                style={{ height: `${Math.max(bodyH(), (scroller?.clientHeight ?? 0) - HEADER)}px` }}
                onPointerDown={resizeList}
                onKeyDown={(e) => {
                  const by = e.key === "ArrowLeft" ? -16 : e.key === "ArrowRight" ? 16 : 0;
                  if (!by) return;
                  e.preventDefault();
                  setListW((w) => Math.min(MAX_LIST, Math.max(MIN_LIST, w + by)));
                }}
              />
            </ul>

            <div class="relative shrink-0" style={{ width: `${width()}px` }}>
              {/* grid */}
              <div aria-hidden="true" class="pointer-events-none absolute inset-0">
                <For each={weekends()}>{(x) => <div class="absolute inset-y-0 bg-well" style={{ left: `${x}px`, width: `${px()}px` }} />}</For>
                <For each={ticks().bottom} keyed={(t) => t.x}>{(t) => <div class="absolute inset-y-0 w-px bg-border-subtle" style={{ left: `${t().x}px` }} />}</For>
                <For each={rows()}>
                  {(r, i) => (
                    <div
                      class={cn("absolute inset-x-0 border-b border-border-subtle", hover() === r.task.id && "bg-muted/60")}
                      style={{ top: `${i() * rowH()}px`, height: `${rowH()}px` }}
                    />
                  )}
                </For>
                <Show when={todayX() >= 0}>
                  <div data-slot="gantt-today" class="absolute inset-y-0 z-10 w-px bg-destructive" style={{ left: `${todayX()}px` }} />
                </Show>
              </div>

              {/* dependency arrows */}
              <svg aria-hidden="true" class="pointer-events-none absolute inset-0 z-10 overflow-visible" width={width()} height={bodyH()}>
                <defs>
                  <marker id={marker} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
                    <path d="M0,0 L8,4 L0,8 z" fill="context-stroke" />
                  </marker>
                </defs>
                <For each={links()}>
                  {(l) => (
                    <path
                      d={l.d}
                      fill="none"
                      stroke={l.active ? "var(--foreground)" : "var(--muted-foreground)"}
                      stroke-opacity={l.active ? 0.9 : 0.5}
                      stroke-width={l.active ? 1.5 : 1}
                      stroke-linejoin="round"
                      marker-end={`url(#${marker})`}
                    />
                  )}
                </For>
              </svg>

              {/* bars */}
              <For each={rows()} keyed={(r) => r.task.id}>
                {(row, i) => {
                  const x = () => xOf(row().start);
                  const w = () => Math.max(px() * 0.5, xOf(row().end) - xOf(row().start));
                  const top = () => i() * rowH();
                  const dragging = () => draft()?.id === row().task.id;
                  const label = () =>
                    row().task.milestone
                      ? labels().milestone(row().task.name, dateLabel(row().start))
                      : labels().bar(row().task.name, dateLabel(row().start), dateLabel(addDays(row().end, -1)), daysOf(row()), row().task.progress !== undefined ? Math.round((row().task.progress ?? 0) * 100) : undefined);
                  return (
                    <Show
                      when={!row().hasChildren}
                      fallback={
                        <div
                          data-task-bar={row().task.id}
                          aria-label={label()}
                          onPointerEnter={() => setHover(row().task.id)}
                          onPointerLeave={() => setHover(null)}
                          role="img"
                          data-slot="gantt-summary"
                          class="absolute z-20 h-1 rounded-full bg-foreground/40 before:absolute before:-bottom-1.5 before:start-0 before:h-2.5 before:w-0.5 before:bg-foreground/40 after:absolute after:-bottom-1.5 after:end-0 after:h-2.5 after:w-0.5 after:bg-foreground/40"
                          style={{ left: `${x()}px`, width: `${w()}px`, top: `${top() + rowH() / 2 - 2}px` }}
                        />
                      }
                    >
                      <Show
                        when={!row().task.milestone}
                        fallback={
                          <button
                            data-task-bar={row().task.id}
                          aria-label={label()}
                          onPointerEnter={() => setHover(row().task.id)}
                          onPointerLeave={() => setHover(null)}
                            type="button"
                            data-slot="gantt-milestone"
                            data-dragging={dragging() ? "" : undefined}
                            aria-describedby={editable() ? instructions : undefined}
                            class="absolute z-20 size-3.5 rotate-45 cursor-pointer rounded-[3px] bg-foreground outline-none select-none [--focus-border-solid:var(--background)] focus-key:focus-border-solid data-dragging:shadow-surface"
                            style={{ left: `${x() - 7}px`, top: `${top() + rowH() / 2 - 7}px`, "touch-action": "pan-y" }}
                            onPointerDown={(e) => drag(row().task, e, "move")}
                            onClick={(e) => !suppressClick && props.onTaskClick?.(row().task, e.currentTarget)}
                            onKeyDown={(e) => onBarKey(row().task, e)}
                          />
                        }
                      >
                        <button
                          data-task-bar={row().task.id}
                          aria-label={label()}
                          onPointerEnter={() => setHover(row().task.id)}
                          onPointerLeave={() => setHover(null)}
                          type="button"
                          data-slot="gantt-bar"
                          data-dragging={dragging() ? "" : undefined}
                          aria-describedby={editable() ? instructions : undefined}
                          style={{
                            ...tintStyle(row().task.color),
                            left: `${x()}px`,
                            width: `${w()}px`,
                            top: `${top() + 6}px`,
                            height: `${rowH() - 12}px`,
                            "touch-action": "pan-y",
                          }}
                          class={cn(
                            "group/bar absolute z-20 flex cursor-pointer items-center overflow-hidden rounded-md text-start text-ui-xs font-medium whitespace-nowrap text-foreground outline-none select-none",
                            "shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--event)_45%,transparent)] focus-key:focus-border data-dragging:shadow-surface",
                            editable() && "cursor-grab",
                          )}
                          onPointerDown={(e) => drag(row().task, e, "move")}
                          onClick={(e) => !suppressClick && props.onTaskClick?.(row().task, e.currentTarget)}
                          onKeyDown={(e) => onBarKey(row().task, e)}
                        >
                          <Show when={row().task.progress !== undefined}>
                            <span
                              aria-hidden="true"
                              data-slot="gantt-progress"
                              class="absolute inset-y-0 start-0 bg-(--event) opacity-35"
                              style={{ width: `${Math.min(1, Math.max(0, row().task.progress ?? 0)) * 100}%` }}
                            />
                          </Show>
                          <span class="relative truncate px-2">{w() >= 48 ? row().task.name : ""}</span>
                          <Show when={editable()}>
                            <span
                              aria-hidden="true"
                              data-slot="gantt-handle"
                              class="absolute inset-y-0 start-0 w-2 cursor-ew-resize touch-none opacity-0 group-hover/bar:opacity-100 after:absolute after:inset-y-1.5 after:start-0.5 after:w-0.5 after:rounded-full after:bg-current after:opacity-40"
                              onPointerDown={(e) => drag(row().task, e, "start")}
                            />
                            <span
                              aria-hidden="true"
                              data-slot="gantt-handle"
                              class="absolute inset-y-0 end-0 w-2 cursor-ew-resize touch-none opacity-0 group-hover/bar:opacity-100 after:absolute after:inset-y-1.5 after:end-0.5 after:w-0.5 after:rounded-full after:bg-current after:opacity-40"
                              onPointerDown={(e) => drag(row().task, e, "end")}
                            />
                          </Show>
                        </button>
                        <Show when={w() < 48}>
                          <span
                            aria-hidden="true"
                            class="pointer-events-none absolute z-20 text-ui-xs whitespace-nowrap text-muted-foreground"
                            style={{ left: `${x() + w() + 6}px`, top: `${top()}px`, "line-height": `${rowH()}px` }}
                          >
                            {row().task.name}
                          </span>
                        </Show>
                      </Show>
                    </Show>
                  );
                }}
              </For>
            </div>
          </div>
        </div>
      </div>
      <p aria-live="assertive" aria-atomic="true" class="sr-only">
        {announcement()}
      </p>
    </div>
  );
}
