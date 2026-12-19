import type { JSX } from "@solidjs/web";
import { For, Show, createEffect, createMemo, createSignal, createUniqueId, flush, onCleanup, onSettled, untrack } from "solid-js";
import { ChevronLeftIcon, ChevronRightIcon, RefreshIcon } from "../icons";
import {
  addDays,
  addMinutes,
  addMonths,
  dayKey,
  diffDays,
  eachDay,
  fromDayKey,
  lastDayOf,
  minutesOfDay,
  sameDay,
  snap,
  startOfDay,
  startOfMonth,
  startOfWeek,
} from "../lib/dates";
import { describeRecurrence, expandRecurrence, shiftLike, shiftRecurrence, type Recurrence } from "../lib/recurrence";
import { tintStyle } from "../lib/tint";
import { cn } from "../lib/utils";
import { Button } from "./button";
import { SegmentedControl } from "./segmented-control";
import { useFormatLocale, useLabels } from "./locale-provider";
import type { UiMessages } from "./locale-provider";

/*
 * A scheduling calendar with month, week, day and agenda views.
 *
 * Pointer: drag an event to move it (to another time or day), drag its bottom edge to change its
 * length, drag across empty time to make a new slot (`onSelectSlot`). On touch, hold an event
 * briefly before dragging so the grid still scrolls. Esc cancels a drag.
 * Keyboard: events are buttons (Enter opens them through `onEventClick`). Alt + arrows move the
 * focused event, by `snapMinutes` (Up/Down) or a day (Left/Right) in week and day views, by a day
 * or a week in month view; Alt + Shift + Up/Down changes its length.
 *
 *   <EventCalendar events={events()} onEventsChange={setEvents} onSelectSlot={openNewEvent} />
 *
 * Changes are published once per drop or key press, so `onEventsChange` can save them. All-day
 * events end at the start of the day after their last day, or anywhere on their last day.
 */

export type CalendarEvent = {
  id: string;
  title: string;
  start: Date;
  end: Date;
  allDay?: boolean;
  /** 1–8 for the chart palette, or any CSS colour. Default 1. */
  color?: number | string;
  location?: string;
  /** Repeat the event; drag or move any occurrence to shift the whole series. */
  recurrence?: Recurrence;
  /** Set by the calendar on the occurrences it passes to callbacks: the series' id. */
  occurrenceOf?: string;
};

export type EventCalendarView = "month" | "week" | "day" | "agenda";

export type EventChange<T> = { event: T; start: Date; end: Date; allDay: boolean };
export type CalendarSlot = { start: Date; end: Date; allDay: boolean };

export type EventCalendarProps<T extends CalendarEvent> = {
  events?: T[];
  defaultEvents?: T[];
  /** The whole list after a move or resize. */
  onEventsChange?: (events: T[]) => void;
  /** The single change: the event as it was, and its new times. */
  onEventChange?: (change: EventChange<T>) => void;
  /** An event was clicked or activated from the keyboard. */
  onEventClick?: (event: T, element: HTMLElement) => void;
  /** Empty time was clicked or dragged across. Without it, empty time does nothing. */
  onSelectSlot?: (slot: CalendarSlot) => void;
  date?: Date;
  defaultDate?: Date;
  onDateChange?: (date: Date) => void;
  view?: EventCalendarView;
  defaultView?: EventCalendarView;
  onViewChange?: (view: EventCalendarView) => void;
  /** Views offered in the switcher, in order. Default all four. */
  views?: EventCalendarView[];
  /** 0 = Sunday … 6 = Saturday. Default 0. */
  weekStartsOn?: number;
  /** BCP 47 locale for names and times. Defaults to the LocaleProvider's, else en-US until mounted, then the browser's. */
  locale?: string;
  /** First and last hour shown in week and day views. Default 0 and 24. */
  startHour?: number;
  endHour?: number;
  /** Hour scrolled into view when week or day view opens. Default 8. */
  scrollToHour?: number;
  /** Pixel height of one hour. Default 48. */
  hourHeight?: number;
  /** Step for moving and resizing, in minutes. Default 15. */
  snapMinutes?: number;
  /** Events per month cell before a "+N more" link. Default 3. */
  maxEventsPerDay?: number;
  /** Days the agenda covers from the current date. Default 14. */
  agendaDays?: number;
  /** No moving, resizing or new slots. */
  readOnly?: boolean;
  /** Custom content inside an event. */
  renderEvent?: (event: T, view: EventCalendarView) => JSX.Element;
  /** Extra controls at the end of the toolbar, such as a New event button. */
  toolbarEnd?: JSX.Element;
  /** Accessible name. Default "Calendar". */
  label?: string;
  /** Words for this calendar, on top of the LocaleProvider's. */
  labels?: Partial<UiMessages["eventCalendar"]>;
  class?: string;
};
const DRAG_START = 4;
const HOLD_MS = 350;

/** Tinted background and `--event` edge colour for an event; see lib/tint. */
export const eventColorStyle = tintStyle;

type Draft = { id: string; start: Date; end: Date; allDay: boolean; recurrence?: Recurrence };

/** The series an event or occurrence belongs to. */
const seriesId = (e: CalendarEvent) => e.occurrenceOf ?? e.id;
type Placed<T> = { event: T; top: number; height: number; col: number; cols: number; startsBefore: boolean; endsAfter: boolean };

/** Side-by-side columns for overlapping timed events in one day. */
function layoutDay<T extends CalendarEvent>(items: { event: T; s: number; e: number }[], minSpan: number) {
  const sorted = [...items].sort((a, b) => a.s - b.s || b.e - a.e);
  const out = new Map<string, { col: number; cols: number }>();
  let cluster: string[] = [];
  let colEnds: number[] = [];
  let clusterEnd = -Infinity;
  const close = () => {
    for (const id of cluster) out.get(id)!.cols = colEnds.length;
    cluster = [];
    colEnds = [];
  };
  for (const it of sorted) {
    const e = Math.max(it.e, it.s + minSpan);
    if (it.s >= clusterEnd) close();
    let col = colEnds.findIndex((end) => end <= it.s);
    if (col < 0) col = colEnds.push(e) - 1;
    else colEnds[col] = e;
    out.set(it.event.id, { col, cols: 1 });
    cluster.push(it.event.id);
    clusterEnd = Math.max(clusterEnd, e);
  }
  close();
  return out;
}

export function EventCalendar<T extends CalendarEvent>(props: EventCalendarProps<T>) {
  const [mounted, setMounted] = createSignal(false, { ownedWrite: true });
  const [now, setNow] = createSignal(new Date(), { ownedWrite: true });
  const [ownEvents, setOwnEvents] = createSignal<T[]>(untrack(() => props.defaultEvents ?? []), { ownedWrite: true });
  const [ownDate, setOwnDate] = createSignal<Date>(untrack(() => props.defaultDate ?? new Date()), { ownedWrite: true });
  const [ownView, setOwnView] = createSignal<EventCalendarView>(untrack(() => props.defaultView ?? "week"), { ownedWrite: true });
  const [draft, setDraft] = createSignal<Draft | null>(null, { ownedWrite: true });
  const [ghost, setGhost] = createSignal<{ day: string; from: number; to: number } | null>(null, { ownedWrite: true });
  const [announcement, setAnnouncement] = createSignal("");
  const instructions = createUniqueId();
  let root!: HTMLDivElement;
  let scroller: HTMLDivElement | undefined;

  const events = createMemo(() => props.events ?? ownEvents());
  const date = createMemo(() => props.date ?? ownDate());
  const view = createMemo(() => props.view ?? ownView());
  const views = () => props.views ?? (["month", "week", "day", "agenda"] as EventCalendarView[]);
  const ws = () => props.weekStartsOn ?? 0;
  const startHour = () => props.startHour ?? 0;
  const endHour = () => props.endHour ?? 24;
  const hourH = () => props.hourHeight ?? 48;
  const step = () => props.snapMinutes ?? 15;
  const editable = () => !props.readOnly && (!!props.onEventsChange || props.events === undefined || !!props.onEventChange);
  const locale = useFormatLocale(() => props.locale);
  const labels = useLabels("eventCalendar", () => props.labels);
  const recurrenceLabels = useLabels("recurrence");

  onSettled(() => {
    setMounted(true);
    const tick = setInterval(() => setNow(new Date()), 60_000);
    setNow(new Date());
    return () => clearInterval(tick);
  });

  const setDate = (d: Date) => {
    if (props.date === undefined) setOwnDate(d);
    props.onDateChange?.(d);
  };
  const setView = (v: EventCalendarView) => {
    if (props.view === undefined) setOwnView(v);
    props.onViewChange?.(v);
  };

  /** Events with the in-progress drag applied. */
  const shown = createMemo(() => {
    const d = draft();
    if (!d) return events();
    return events().map((e) => (e.id === d.id ? ({ ...e, start: d.start, end: d.end, allDay: d.allDay, recurrence: d.recurrence } as T) : e));
  });

  const isAllDayRow = (e: CalendarEvent) => !!e.allDay || diffDays(e.start, lastDayOf(e.start, e.end)) > 0;



  /* range ------------------------------------------------------------------------------------- */

  const days = createMemo(() => {
    const v = view();
    if (v === "day") return [startOfDay(date())];
    if (v === "week") return eachDay(startOfWeek(date(), ws()), addDays(startOfWeek(date(), ws()), 6));
    if (v === "agenda") return eachDay(startOfDay(date()), addDays(startOfDay(date()), (props.agendaDays ?? 14) - 1));
    const first = startOfWeek(startOfMonth(date()), ws());
    return eachDay(first, addDays(first, 41));
  });
  /** Shown events with repeating ones expanded into the occurrences in view. */
  const expanded = createMemo(() => {
    const list = days();
    const from = list[0];
    const to = addDays(list[list.length - 1], 1);
    const out: T[] = [];
    for (const e of shown()) {
      if (!e.recurrence) {
        out.push(e);
        continue;
      }
      for (const o of expandRecurrence(e.start, e.end, e.recurrence, from, to))
        out.push({ ...e, id: `${e.id}#${o.index}`, start: o.start, end: o.end, occurrenceOf: e.id } as T);
    }
    return out;
  });
  /** Events touching each day, by day key, in start order. */
  const byDay = createMemo(() => {
    const map = new Map<string, T[]>();
    const sorted = [...expanded()].sort((a, b) => +a.start - +b.start || +b.end - +a.end);
    for (const e of sorted) for (const d of eachDay(e.start, lastDayOf(e.start, e.end))) {
      const k = dayKey(d);
      const list = map.get(k);
      if (list) list.push(e);
      else map.set(k, [e]);
    }
    return map;
  });


  const fmt = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale(), o);
  const timeFmt = createMemo(() => fmt({ hour: "numeric", minute: "2-digit" }));
  const hourFmt = createMemo(() => fmt({ hour: "numeric" }));
  const time = (d: Date) => timeFmt().format(d);
  const range = (e: CalendarEvent) => (e.allDay ? labels().allDay : timeFmt().formatRange(e.start, e.end));
  const eventLabel = (e: CalendarEvent) =>
    labels().event(e.title, range(e), e.recurrence ? describeRecurrence(e.recurrence, locale(), recurrenceLabels()) : undefined);
  const dayLabel = (d: Date) => fmt({ weekday: "long", month: "long", day: "numeric" }).format(d);

  const title = createMemo(() => {
    const v = view();
    const d = date();
    if (v === "month") return fmt({ month: "long", year: "numeric" }).format(d);
    if (v === "day") return fmt({ weekday: "long", month: "long", day: "numeric", year: "numeric" }).format(d);
    const list = days();
    const a = list[0];
    const b = list[list.length - 1];
    const sameMonth = a.getMonth() === b.getMonth() && a.getFullYear() === b.getFullYear();
    return fmt(sameMonth ? { month: "long", day: "numeric", year: "numeric" } : { month: "short", day: "numeric", year: "numeric" }).formatRange(a, b);
  });

  const go = (dir: -1 | 1) => {
    const v = view();
    const d = date();
    setDate(v === "month" ? addMonths(d, dir) : v === "week" ? addDays(d, 7 * dir) : v === "day" ? addDays(d, dir) : addDays(d, (props.agendaDays ?? 14) * dir));
  };
  const openDay = (d: Date) => {
    setDate(d);
    if (views().includes("day")) setView("day");
  };

  /* committing --------------------------------------------------------------------------------- */

  /** Where `event` (or the series behind an occurrence) goes when the shown event moves to these times. */
  const place = (event: T, start: Date, end: Date, allDay: boolean): Draft => {
    const series = event.occurrenceOf ? events().find((e) => e.id === event.occurrenceOf) : undefined;
    if (!series) return { id: event.id, start, end, allDay, recurrence: event.recurrence };
    return {
      id: series.id,
      start: shiftLike(series.start, event.start, start),
      end: shiftLike(series.end, event.end, end),
      allDay,
      recurrence: series.recurrence && shiftRecurrence(series.recurrence, diffDays(event.start, start)),
    };
  };

  const commit = (d: Draft, resized = false) => {
    const { id, start, end, allDay } = d;
    const event = events().find((e) => e.id === id);
    if (!event) return false;
    if (+event.start === +start && +event.end === +end && !!event.allDay === allDay) return false;
    const next = events().map((e) => (e.id === id ? ({ ...e, start, end, allDay, ...(e.recurrence ? { recurrence: d.recurrence } : {}) } as T) : e));
    if (props.events === undefined) setOwnEvents(next);
    props.onEventsChange?.(next);
    props.onEventChange?.({ event, start, end, allDay });
    const when = allDay ? fmt({ weekday: "short", month: "short", day: "numeric" }).format(start) : `${fmt({ weekday: "short" }).format(start)} ${time(start)} – ${time(end)}`;
    const name = event.recurrence ? `${event.title}, every occurrence,` : event.title;
    setAnnouncement(resized ? `${name} now ${when}` : `${name} moved to ${when}`);
    return true;
  };

  const refocus = (id: string) =>
    queueMicrotask(() => root.querySelector<HTMLElement>(`[data-event-id="${CSS.escape(id)}"]`)?.focus({ preventScroll: false }));

  /* pointer: shared ---------------------------------------------------------------------------- */

  let suppressClick = false;
  let frame = 0;
  onCleanup(() => frame && cancelAnimationFrame(frame));

  /** Runs a drag from a pointerdown: `onMove` gets the pointer once past the threshold, `onEnd` the outcome. */
  const startDrag = (
    e: PointerEvent,
    handlers: { onMove: (x: number, y: number) => void; onEnd: (cancelled: boolean, moved: boolean) => void; hold?: boolean },
  ) => {
    const sx = e.clientX;
    const sy = e.clientY;
    const touch = e.pointerType !== "mouse";
    let started = false;
    let armed = !(touch && handlers.hold);
    let x = sx;
    let y = sy;
    const timer = armed ? 0 : window.setTimeout(() => (armed = true), HOLD_MS);
    const scroll = () => {
      if (!started || !scroller) return;
      const r = scroller.getBoundingClientRect();
      const edge = 40;
      if (y < r.top + edge) scroller.scrollTop -= Math.ceil((r.top + edge - y) / 5);
      else if (y > r.bottom - edge) scroller.scrollTop += Math.ceil((y - (r.bottom - edge)) / 5);
      handlers.onMove(x, y);
      frame = requestAnimationFrame(scroll);
    };
    const move = (ev: PointerEvent) => {
      x = ev.clientX;
      y = ev.clientY;
      if (!started) {
        if (Math.hypot(x - sx, y - sy) < DRAG_START) return;
        if (!armed) return stop(true, false);
        started = true;
        root.setAttribute("data-dragging", "");
        frame = requestAnimationFrame(scroll);
      }
      handlers.onMove(x, y);
    };
    const blockTouch = (ev: TouchEvent) => started && ev.cancelable && ev.preventDefault();
    const key = (ev: KeyboardEvent) => {
      if (ev.key !== "Escape" || !started) return;
      ev.preventDefault();
      ev.stopPropagation();
      stop(true, true);
    };
    const stop = (cancelled: boolean, notify = true) => {
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", cancel);
      window.removeEventListener("touchmove", blockTouch);
      window.removeEventListener("keydown", key, true);
      root.removeAttribute("data-dragging");
      if (started) {
        suppressClick = true;
        setTimeout(() => (suppressClick = false), 0);
      }
      if (notify) handlers.onEnd(cancelled, started);
    };
    const up = () => stop(false);
    const cancel = () => stop(true);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", cancel);
    window.addEventListener("touchmove", blockTouch, { passive: false });
    window.addEventListener("keydown", key, true);
  };

  const dayAt = (x: number, y: number) => {
    const el = document.elementFromPoint(x, y)?.closest<HTMLElement>("[data-day]");
    return el && root.contains(el) ? el : null;
  };

  /** Drag a timed event (move) or its bottom edge (resize) in week and day views. */
  const dragTimed = (event: T, e: PointerEvent, mode: "move" | "resize") => {
    if (!editable() || e.button !== 0) return;
    if (mode === "resize") e.stopPropagation();
    const sy = e.clientY;
    const scroll0 = scroller?.scrollTop ?? 0;
    const originDay = startOfDay(event.start);
    const duration = +event.end - +event.start;
    let dayOffset = 0;
    startDrag(e, {
      hold: mode === "move",
      onMove: (x, y) => {
        const minutes = snap(((y - sy + ((scroller?.scrollTop ?? 0) - scroll0)) / hourH()) * 60, step());
        if (mode === "resize") {
          const end = addMinutes(event.end, minutes);
          const min = addMinutes(event.start, step());
          setDraft(place(event, event.start, end < min ? min : end, false));
          return;
        }
        const cell = dayAt(x, y);
        if (cell?.dataset.timed !== undefined) dayOffset = diffDays(originDay, fromDayKey(cell.dataset.day!));
        const start = addDays(addMinutes(event.start, minutes), dayOffset);
        setDraft(place(event, start, new Date(+start + duration), false));
      },
      onEnd: (cancelled, moved) => {
        const d = draft();
        setDraft(null);
        if (!moved || cancelled || !d) return;
        commit(d, mode === "resize");
      },
    });
  };

  /** Drag an all-day or month chip to another day. */
  const dragDays = (event: T, e: PointerEvent, fromDay: string) => {
    if (!editable() || e.button !== 0) return;
    startDrag(e, {
      hold: true,
      onMove: (x, y) => {
        const cell = dayAt(x, y);
        if (!cell || cell.dataset.timed !== undefined) return;
        const offset = diffDays(fromDayKey(fromDay), fromDayKey(cell.dataset.day!));
        setDraft(place(event, addDays(event.start, offset), addDays(event.end, offset), !!event.allDay));
      },
      onEnd: (cancelled, moved) => {
        const d = draft();
        setDraft(null);
        if (!moved || cancelled || !d) return;
        commit(d);
      },
    });
  };

  /** Drag across empty time to propose a new slot. */
  const dragSlot = (day: Date, e: PointerEvent) => {
    if (!props.onSelectSlot || props.readOnly || e.button !== 0 || e.pointerType !== "mouse") return;
    if ((e.target as HTMLElement).closest("[data-event-id]")) return;
    const col = e.currentTarget as HTMLElement;
    const at = (y: number) => {
      const m = startHour() * 60 + ((y - col.getBoundingClientRect().top) / hourH()) * 60;
      return Math.max(startHour() * 60, Math.min(endHour() * 60, Math.floor(m / step()) * step()));
    };
    const anchor = at(e.clientY);
    const key = dayKey(day);
    setGhost({ day: key, from: anchor, to: anchor + 60 });
    e.preventDefault();
    startDrag(e, {
      onMove: (_x, y) => {
        const m = at(y);
        setGhost({ day: key, from: Math.min(anchor, m), to: Math.max(anchor, m) + step() });
      },
      onEnd: (cancelled) => {
        const g = ghost();
        setGhost(null);
        if (cancelled || !g) return;
        props.onSelectSlot!({ start: addMinutes(day, g.from), end: addMinutes(day, g.to), allDay: false });
      },
    });
  };

  /* keyboard ---------------------------------------------------------------------------------- */

  const onEventKey = (event: T, e: KeyboardEvent, grid: "timed" | "days") => {
    if (!e.altKey || !editable()) return;
    const rtl = getComputedStyle(root).direction === "rtl";
    const k = e.key;
    let start = event.start;
    let end = event.end;
    const resized = e.shiftKey && grid === "timed" && (k === "ArrowUp" || k === "ArrowDown");
    if (e.shiftKey && grid === "timed" && (k === "ArrowUp" || k === "ArrowDown")) {
      end = addMinutes(end, k === "ArrowUp" ? -step() : step());
      if (+end - +start < step() * 60_000) return e.preventDefault();
    } else if (k === "ArrowLeft" || k === "ArrowRight") {
      const by = (k === "ArrowLeft") !== rtl ? -1 : 1;
      start = addDays(start, by);
      end = addDays(end, by);
    } else if (k === "ArrowUp" || k === "ArrowDown") {
      const by = k === "ArrowUp" ? -1 : 1;
      if (grid === "timed") {
        start = addMinutes(start, by * step());
        end = addMinutes(end, by * step());
      } else {
        start = addDays(start, by * 7);
        end = addDays(end, by * 7);
      }
    } else return;
    e.preventDefault();
    if (commit(place(event, start, end, !!event.allDay), resized)) refocus(event.id);
  };

  const click = (event: T, e: MouseEvent) => {
    if (suppressClick) return;
    props.onEventClick?.(event, e.currentTarget as HTMLElement);
  };

  /* views ------------------------------------------------------------------------------------- */

  const Chip = (p: { event: T; day: Date; grid: "days" }) => {
    const continues = () => !sameDay(p.event.start, p.day) && !p.event.allDay;
    return (
      <button
        type="button"
        data-event-id={p.event.id}
        data-slot="event-calendar-event"
        data-dragging={draft()?.id === seriesId(p.event) ? "" : undefined}
        aria-label={eventLabel(p.event)}
        aria-describedby={editable() ? instructions : undefined}
        style={eventColorStyle(p.event.color)}
        class={cn(
          "flex h-5 w-full min-w-0 shrink-0 cursor-pointer items-center gap-1.5 rounded-md px-1.5 text-start text-ui-xs text-foreground outline-none select-none",
          "shadow-[inset_2px_0_0_var(--event)] focus-key:focus-border data-dragging:opacity-70 data-dragging:shadow-surface rtl:shadow-[inset_-2px_0_0_var(--event)]",
          editable() && "touch-pan-y",
        )}
        onPointerDown={(e) => dragDays(p.event, e, dayKey(p.day))}
        onClick={(e) => click(p.event, e)}
        onKeyDown={(e) => onEventKey(p.event, e, p.grid)}
      >
        <Show when={props.renderEvent} fallback={
          <>
            <Show when={!p.event.allDay && !continues()}>
              <span class="shrink-0 text-muted-foreground tabular-nums">{time(p.event.start)}</span>
            </Show>
            <span class="min-w-0 truncate font-medium">{p.event.title}</span>
            <Show when={p.event.recurrence}>
              <RefreshIcon class="ms-auto size-3 shrink-0 text-muted-foreground" aria-hidden="true" />
            </Show>
          </>
        }>
          {props.renderEvent!(p.event, view())}
        </Show>
      </button>
    );
  };

  const MonthView = () => {
    const weekdays = createMemo(() => days().slice(0, 7).map((d) => fmt({ weekday: "short" }).format(d)));
    const weeks = createMemo(() => Array.from({ length: 6 }, (_, w) => days().slice(w * 7, w * 7 + 7)));
    const max = () => props.maxEventsPerDay ?? 3;
    return (
      <div data-slot="event-calendar-month" class="flex min-h-0 flex-1 flex-col">
        <div class="grid shrink-0 grid-cols-7 border-b border-border-subtle" aria-hidden="true">
          <For each={weekdays()}>{(w) => <div class="px-2 py-1.5 text-ui-xs font-medium text-muted-foreground">{w}</div>}</For>
        </div>
        <div class="grid min-h-0 flex-1 grid-rows-6">
          <For each={weeks()}>
            {(week) => (
              <div class="grid min-h-0 grid-cols-7 border-b border-border-subtle last:border-b-0">
                <For each={week}>
                  {(day) => {
                    const list = () => byDay().get(dayKey(day)) ?? [];
                    const outside = () => day.getMonth() !== date().getMonth();
                    const today = () => mounted() && sameDay(day, now());
                    return (
                      <div
                        role="group"
                        aria-label={dayLabel(day)}
                        data-day={dayKey(day)}
                        data-outside={outside() ? "" : undefined}
                        data-drop={draft() && list().some((e) => seriesId(e) === draft()!.id) ? "" : undefined}
                        class="flex min-h-0 min-w-0 flex-col gap-0.5 overflow-hidden border-e border-border-subtle p-1 transition-colors duration-quick last:border-e-0 data-drop:bg-muted/60 data-outside:bg-muted/30"
                        onClick={(e) => {
                          if (e.target !== e.currentTarget || !props.onSelectSlot || props.readOnly) return;
                          props.onSelectSlot({ start: day, end: addDays(day, 1), allDay: true });
                        }}
                      >
                        <button
                          type="button"
                          aria-label={labels().openDay(dayLabel(day))}
                          data-today={today() ? "" : undefined}
                          class="mb-0.5 inline-flex size-6 shrink-0 cursor-pointer items-center justify-center self-start rounded-full text-ui-xs font-medium tabular-nums outline-none hover:bg-muted focus-key:bg-focus-highlight data-today:bg-foreground data-today:text-background in-data-outside:text-muted-foreground"
                          onClick={() => openDay(day)}
                        >
                          {day.getDate()}
                        </button>
                        <For each={list().slice(0, list().length > max() ? max() - 1 : max())}>{(event) => <Chip event={event} day={day} grid="days" />}</For>
                        <Show when={list().length > max()}>
                          <button
                            type="button"
                            class="h-5 shrink-0 cursor-pointer self-start rounded-md px-1.5 text-ui-xs font-medium text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-key:focus-border"
                            onClick={() => openDay(day)}
                          >
                            {labels().more(list().length - max() + 1)}
                          </button>
                        </Show>
                      </div>
                    );
                  }}
                </For>
              </div>
            )}
          </For>
        </div>
      </div>
    );
  };

  const TimeView = () => {
    const hours = createMemo(() => Array.from({ length: endHour() - startHour() }, (_, i) => startHour() + i));
    const allDay = (d: Date) => (byDay().get(dayKey(d)) ?? []).filter(isAllDayRow);
    const hasAllDay = createMemo(() => days().some((d) => allDay(d).length > 0));
    const gridH = () => (endHour() - startHour()) * hourH();
    const placed = (d: Date): Placed<T>[] => {
      const dayStart = +d;
      const lo = startHour() * 60;
      const hi = endHour() * 60;
      const items = (byDay().get(dayKey(d)) ?? [])
        .filter((e) => !isAllDayRow(e))
        .map((event) => {
          const s = Math.max(lo, sameDay(event.start, d) ? minutesOfDay(event.start) : 0);
          const endM = (+event.end - dayStart) / 60_000;
          return { event, s, e: Math.min(hi, Math.max(s, endM)) };
        })
        .filter((it) => it.e > lo && it.s < hi);
      const cols = layoutDay(items, (20 / hourH()) * 60);
      return items.map((it) => ({
        event: it.event,
        top: ((it.s - lo) / 60) * hourH(),
        height: Math.max(20, ((it.e - it.s) / 60) * hourH()),
        col: cols.get(it.event.id)!.col,
        cols: cols.get(it.event.id)!.cols,
        startsBefore: !sameDay(it.event.start, d),
        endsAfter: +it.event.end > dayStart + endHour() * 3_600_000,
      }));
    };

    onSettled(() => {
      if (scroller) scroller.scrollTop = Math.max(0, ((props.scrollToHour ?? 8) - startHour()) * hourH());
    });

    return (
      <div data-slot="event-calendar-time" class="flex min-h-0 flex-1 flex-col">
        <div class="flex shrink-0 overflow-y-hidden border-b border-border-subtle ps-14 [scrollbar-gutter:stable]">
          <For each={days()}>
            {(d) => {
              const today = () => mounted() && sameDay(d, now());
              return (
                <button
                  type="button"
                  aria-label={labels().openDay(dayLabel(d))}
                  disabled={view() === "day"}
                  data-today={today() ? "" : undefined}
                  class="group/day flex min-w-0 flex-1 cursor-pointer items-baseline justify-center gap-1.5 py-1.5 text-ui-sm text-muted-foreground outline-none hover:text-foreground focus-key:focus-border disabled:cursor-default"
                  onClick={() => openDay(d)}
                >
                  <span>{fmt({ weekday: "short" }).format(d)}</span>
                  <span class="inline-flex size-6 items-center justify-center rounded-full font-medium text-foreground tabular-nums group-data-today/day:bg-foreground group-data-today/day:text-background">
                    {d.getDate()}
                  </span>
                </button>
              );
            }}
          </For>
        </div>
        <Show when={hasAllDay()}>
          <div class="flex max-h-24 shrink-0 overflow-y-auto border-b border-border-subtle [scrollbar-gutter:stable]">
            <div class="flex w-14 shrink-0 items-start justify-end pe-2 pt-1 text-ui-2xs text-muted-foreground">{labels().allDay}</div>
            <For each={days()}>
              {(d) => (
                <div
                  role="group"
                  aria-label={labels().allDayOn(dayLabel(d))}
                  data-day={dayKey(d)}
                  class="flex min-w-0 flex-1 flex-col gap-0.5 border-s border-border-subtle p-1"
                >
                  <For each={allDay(d)}>{(event) => <Chip event={event} day={d} grid="days" />}</For>
                </div>
              )}
            </For>
          </div>
        </Show>
        <div ref={(el) => (scroller = el)} data-slot="event-calendar-scroller" class="relative min-h-0 flex-1 overflow-y-auto overscroll-y-contain [scrollbar-gutter:stable]">
          <div class="relative flex" style={{ height: `${gridH()}px` }}>
            <div class="relative w-14 shrink-0" aria-hidden="true">
              <For each={hours()}>
                {(h, i) => (
                  <Show when={i() > 0}>
                    <span class="absolute end-2 -translate-y-1/2 text-ui-2xs text-muted-foreground tabular-nums" style={{ top: `${i() * hourH()}px` }}>
                      {hourFmt().format(new Date(2000, 0, 1, h))}
                    </span>
                  </Show>
                )}
              </For>
            </div>
            <For each={days()}>
              {(d) => {
                const g = () => (ghost()?.day === dayKey(d) ? ghost() : null);
                const nowTop = () => (mounted() && sameDay(d, now()) ? ((minutesOfDay(now()) - startHour() * 60) / 60) * hourH() : -1);
                return (
                  <div
                    role="group"
                    aria-label={dayLabel(d)}
                    data-day={dayKey(d)}
                    data-timed=""
                    class={cn("relative min-w-0 flex-1 border-s border-border-subtle", props.onSelectSlot && !props.readOnly && "cursor-cell")}
                    style={{
                      "background-image": `repeating-linear-gradient(to bottom, transparent 0, transparent ${hourH() - 1}px, var(--border-subtle) ${hourH() - 1}px, var(--border-subtle) ${hourH()}px)`,
                    }}
                    onPointerDown={(e) => dragSlot(d, e)}
                  >
                    <For each={placed(d)}>
                      {(p) => (
                        <button
                          type="button"
                          data-event-id={p.event.id}
                          data-slot="event-calendar-event"
                          data-dragging={draft()?.id === seriesId(p.event) ? "" : undefined}
                          aria-label={eventLabel(p.event)}
                          aria-describedby={editable() ? instructions : undefined}
                          style={{
                            ...eventColorStyle(p.event.color),
                            top: `${p.top}px`,
                            height: `${p.height}px`,
                            "inset-inline-start": `calc(${(p.col / p.cols) * 100}% + 2px)`,
                            width: `calc(${100 / p.cols}% - 4px)`,
                          }}
                          class={cn(
                            "group/event absolute flex cursor-pointer flex-col overflow-hidden rounded-lg px-1.5 py-1 text-start text-ui-xs leading-tight text-foreground outline-none select-none",
                            "shadow-[inset_2px_0_0_var(--event),0_0_0_1px_var(--background)] rtl:shadow-[inset_-2px_0_0_var(--event),0_0_0_1px_var(--background)]",
                            "focus-visible:z-10 focus-key:focus-border data-dragging:z-20 data-dragging:opacity-90 data-dragging:shadow-surface",
                            editable() && "touch-pan-y",
                            p.startsBefore && "rounded-t-none",
                            p.endsAfter && "rounded-b-none",
                          )}
                          onPointerDown={(e) => dragTimed(p.event, e, "move")}
                          onClick={(e) => click(p.event, e)}
                          onKeyDown={(e) => onEventKey(p.event, e, "timed")}
                        >
                          <Show when={props.renderEvent} fallback={
                            <>
                              <span class="flex min-w-0 items-center gap-1 font-medium">
                                <span class="truncate">{p.event.title}</span>
                                <Show when={p.event.recurrence}>
                                  <RefreshIcon class="size-3 shrink-0 text-muted-foreground" aria-hidden="true" />
                                </Show>
                              </span>
                              <Show when={p.height >= 34}>
                                <span class="truncate text-muted-foreground tabular-nums">{range(p.event)}</span>
                              </Show>
                              <Show when={p.event.location && p.height >= 52}>
                                <span class="truncate text-muted-foreground">{p.event.location}</span>
                              </Show>
                            </>
                          }>
                            {props.renderEvent!(p.event, view())}
                          </Show>
                          <Show when={editable() && !p.endsAfter}>
                            <span
                              aria-hidden="true"
                              data-slot="event-calendar-resize"
                              class="absolute inset-x-0 bottom-0 h-2 cursor-ns-resize touch-none after:absolute after:bottom-0.5 after:left-1/2 after:h-0.5 after:w-4 after:-translate-x-1/2 after:rounded-full after:bg-current after:opacity-0 group-hover/event:after:opacity-30"
                              onPointerDown={(e) => dragTimed(p.event, e, "resize")}
                            />
                          </Show>
                        </button>
                      )}
                    </For>
                    <Show when={g()}>
                      <div
                        aria-hidden="true"
                        data-slot="event-calendar-ghost"
                        class="pointer-events-none absolute inset-x-0.5 rounded-lg bg-foreground/8 px-1.5 py-1 text-ui-xs text-muted-foreground shadow-[inset_0_0_0_1px_var(--border)] tabular-nums"
                        style={{ top: `${((g()!.from - startHour() * 60) / 60) * hourH()}px`, height: `${((g()!.to - g()!.from) / 60) * hourH()}px` }}
                      >
                        {time(addMinutes(d, g()!.from))} – {time(addMinutes(d, g()!.to))}
                      </div>
                    </Show>
                    <Show when={nowTop() >= 0 && nowTop() <= gridH()}>
                      <div
                        aria-hidden="true"
                        data-slot="event-calendar-now"
                        class="pointer-events-none absolute inset-x-0 z-10 h-px bg-destructive before:absolute before:-top-[3px] before:-start-[4px] before:size-[7px] before:rounded-full before:bg-destructive"
                        style={{ top: `${nowTop()}px` }}
                      />
                    </Show>
                  </div>
                );
              }}
            </For>
          </div>
        </div>
      </div>
    );
  };

  const AgendaView = () => {
    const withEvents = createMemo(() => days().filter((d) => (byDay().get(dayKey(d)) ?? []).length > 0));
    return (
      <div data-slot="event-calendar-agenda" class="min-h-0 flex-1 overflow-y-auto overscroll-y-contain">
        <Show
          when={withEvents().length > 0}
          fallback={<p class="px-4 py-10 text-center text-ui text-muted-foreground">{labels().noEvents(props.agendaDays ?? 14)}</p>}
        >
          <ol class="flex flex-col">
            <For each={withEvents()}>
              {(d) => (
                <li class="flex gap-4 border-b border-border-subtle px-3 py-2.5 last:border-b-0">
                  <button
                    type="button"
                    aria-label={labels().openDay(dayLabel(d))}
                    data-today={mounted() && sameDay(d, now()) ? "" : undefined}
                    class="group/day flex w-24 shrink-0 cursor-pointer items-baseline gap-1.5 whitespace-nowrap self-start rounded-md text-start outline-none focus-key:focus-border"
                    onClick={() => openDay(d)}
                  >
                    <span class="inline-flex size-7 items-center justify-center rounded-full text-ui-lg font-medium tabular-nums group-data-today/day:bg-foreground group-data-today/day:text-background">
                      {d.getDate()}
                    </span>
                    <span class="text-ui-xs text-muted-foreground uppercase">{fmt({ month: "short", weekday: "short" }).format(d)}</span>
                  </button>
                  <ul class="flex min-w-0 flex-1 flex-col gap-1">
                    <For each={byDay().get(dayKey(d)) ?? []}>
                      {(event) => (
                        <li>
                          <button
                            type="button"
                            data-event-id={event.id}
                            data-slot="event-calendar-event"
                            style={{ "--event": tintStyle(event.color)["--event" as keyof JSX.CSSProperties] } as JSX.CSSProperties}
                            class="flex w-full min-w-0 cursor-pointer items-center gap-3 rounded-lg px-2 py-1.5 text-start text-ui outline-none hover:bg-muted focus-key:bg-focus-highlight"
                            onClick={(e) => click(event, e)}
                          >
                            <span class="w-28 shrink-0 text-ui-sm text-muted-foreground tabular-nums">{range(event)}</span>
                            <span class="size-2 shrink-0 rounded-full bg-(--event)" aria-hidden="true" />
                            <span class="min-w-0 truncate font-medium">{event.title}</span>
                            <Show when={event.location}>
                              <span class="ms-auto min-w-0 truncate text-ui-sm text-muted-foreground">{event.location}</span>
                            </Show>
                          </button>
                        </li>
                      )}
                    </For>
                  </ul>
                </li>
              )}
            </For>
          </ol>
        </Show>
      </div>
    );
  };

  // Re-scroll to the working hours whenever week or day view opens.
  createEffect(view, (v) => {
    if ((v === "week" || v === "day") && scroller) scroller.scrollTop = Math.max(0, ((props.scrollToHour ?? 8) - startHour()) * hourH());
  });

  return (
    <div
      ref={root}
      data-slot="event-calendar"
      data-view={view()}
      role="region"
      aria-label={props.label ?? labels().label}
      class={cn("flex min-h-0 flex-col overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-raised data-dragging:cursor-grabbing data-dragging:select-none", props.class)}
    >
      <p id={instructions} class="sr-only">
        {labels().instructions}
      </p>
      <div data-slot="event-calendar-toolbar" class="flex shrink-0 flex-wrap items-center gap-2 border-b border-border-subtle p-2">
        <Button variant="secondary" size="sm" onClick={() => setDate(new Date())}>
          {labels().today}
        </Button>
        <div class="flex items-center">
          <Button variant="ghost" size="icon-sm" aria-label={{ month: labels().previousMonth, week: labels().previousWeek, day: labels().previousDay, agenda: labels().previousDays }[view()]} onClick={() => go(-1)}>
            <ChevronLeftIcon class="rtl:-scale-x-100" />
          </Button>
          <Button variant="ghost" size="icon-sm" aria-label={{ month: labels().nextMonth, week: labels().nextWeek, day: labels().nextDay, agenda: labels().nextDays }[view()]} onClick={() => go(1)}>
            <ChevronRightIcon class="rtl:-scale-x-100" />
          </Button>
        </div>
        <h2 class="min-w-0 truncate text-ui-lg font-semibold" aria-live="polite">
          {title()}
        </h2>
        <div class="ms-auto flex items-center gap-2">
          <Show when={views().length > 1}>
            <SegmentedControl
              size="sm"
              ariaLabel={labels().view}
              value={view()}
              onChange={(v) => v && setView(v as EventCalendarView)}
              options={views().map((v) => ({ value: v, label: labels()[v] }))}
            />
          </Show>
          {props.toolbarEnd}
        </div>
      </div>
      <Show when={view() === "month"}>
        <MonthView />
      </Show>
      <Show when={view() === "week" || view() === "day"}>
        <TimeView />
      </Show>
      <Show when={view() === "agenda"}>
        <AgendaView />
      </Show>
      <p aria-live="assertive" aria-atomic="true" class="sr-only">
        {announcement()}
      </p>
    </div>
  );
}
