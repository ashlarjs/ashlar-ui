import { Calendar as KCalendar } from "@kobalte/core/calendar";
import type { JSX } from "@solidjs/web";
import { For, Show, createEffect, createMemo, createSignal, omit, onSettled, untrack } from "solid-js";
import { ChevronLeftIcon, ChevronRightIcon } from "../icons";
import { cn } from "../lib/utils";

/*
 * A month grid for picking one date or a range, built on Kobalte's Calendar. Arrow keys move by
 * day and week, Home/End to the week's edges, PageUp/PageDown by month (Shift for a year). Weeks
 * start on the locale's first day unless `weekStartsOn` says otherwise. In range mode the first
 * click sets the start and the second the end; `onChange` fires once the range is complete.
 */
export type DateRange = { from?: Date; to?: Date };

export const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const startOfMonth = (d: Date) => new Date(d.getFullYear(), d.getMonth(), 1);
export const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
export function addMonths(d: Date, n: number) {
  const target = new Date(d.getFullYear(), d.getMonth() + n, 1);
  const last = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
  return new Date(target.getFullYear(), target.getMonth(), Math.min(d.getDate(), last));
}
export const dayNum = (d: Date) => Math.round((startOfDay(d).getTime() - startOfDay(d).getTimezoneOffset() * 6e4) / 864e5);
export const sameDay = (a?: Date | null, b?: Date | null) => !!a && !!b && dayNum(a) === dayNum(b);
const monthIndex = (d: Date) => d.getFullYear() * 12 + d.getMonth();
export const isoKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

const FW = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
/** Adds a first-day-of-week extension (`-u-fw-mon`) so Kobalte lays weeks out from that day. */
function withWeekStart(locale: string | undefined, weekStartsOn: number | undefined) {
  if (weekStartsOn === undefined) return locale;
  try {
    const base = new Intl.Locale(locale ?? (typeof navigator === "undefined" ? "en-US" : navigator.language));
    return new Intl.Locale(base.baseName, { firstDayOfWeek: FW[((weekStartsOn % 7) + 7) % 7] } as Intl.LocaleOptions).toString();
  } catch {
    return locale;
  }
}

type CommonProps = Omit<JSX.HTMLAttributes<HTMLDivElement>, "onChange"> & {
  /** Month shown first (uncontrolled start: the selection's month, else today). */
  defaultMonth?: Date;
  month?: Date;
  onMonthChange?: (month: Date) => void;
  /** Months side by side. */
  numberOfMonths?: number;
  min?: Date;
  max?: Date;
  /** Extra rule for unavailable days, e.g. weekends. */
  isDateDisabled?: (date: Date) => boolean;
  /** 0 = Sunday … 6 = Saturday. Defaults to the locale's. */
  weekStartsOn?: number;
  /** BCP 47 locale for month and weekday names. Defaults to en-US until mounted, then the browser's. */
  locale?: string;
  /** Show the trailing and leading days of neighbouring months (single month only). Default true. */
  showOutsideDays?: boolean;
  /** Names of the month arrows. */
  labels?: { previousMonth?: string; nextMonth?: string };
};

export type CalendarSingleProps = CommonProps & {
  mode?: "single";
  value?: Date | null;
  defaultValue?: Date | null;
  onChange?: (date: Date | null) => void;
};

export type CalendarRangeProps = CommonProps & {
  mode: "range";
  value?: DateRange;
  defaultValue?: DateRange;
  onChange?: (range: DateRange) => void;
};

export type CalendarProps = CalendarSingleProps | CalendarRangeProps;

const navButton =
  "inline-flex size-7 cursor-pointer items-center justify-center rounded-lg text-muted-foreground outline-none hover:bg-secondary hover:text-foreground focus-key:bg-focus-highlight disabled:pointer-events-none disabled:opacity-40 [&_svg]:size-4";

const dayTrigger = cn(
  "relative inline-flex size-8 cursor-pointer items-center justify-center rounded-lg tabular-nums outline-none transition-colors duration-instant select-none",
  "hover:bg-secondary focus-key:bg-focus-highlight",
  "data-outside-month:text-muted-foreground/60",
  "data-today:not-data-selected:font-semibold data-today:not-data-selected:underline data-today:not-data-selected:underline-offset-4",
  "data-unavailable:cursor-not-allowed data-unavailable:text-muted-foreground/40 data-unavailable:line-through data-unavailable:hover:bg-transparent",
  "data-disabled:cursor-not-allowed data-disabled:text-muted-foreground/40 data-disabled:hover:bg-transparent",
);
// Single: the selected day is a filled tile, 2px clear of its neighbours (range mode keeps no column gap so the band joins). Range: days between the ends get a tint, the ends are filled.
const singleSelected = "data-selected:animate-pop data-selected:bg-primary data-selected:font-semibold data-selected:text-primary-foreground data-selected:hover:bg-primary focus-key:data-selected:bg-primary data-selected:focus-gap-primary focus-key:data-selected:focus-border-solid";
const rangeSelected = cn(
  "data-selected:rounded-none data-selected:bg-foreground/8 data-selected:hover:bg-foreground/12",
  "data-selection-start:rounded-s-lg data-selection-end:rounded-e-lg",
  "data-selection-start:bg-primary data-selection-start:font-semibold data-selection-start:text-primary-foreground data-selection-start:hover:bg-primary focus-key:data-selection-start:bg-primary data-selection-start:focus-gap-primary focus-key:data-selection-start:focus-border-solid",
  "data-selection-end:bg-primary data-selection-end:font-semibold data-selection-end:text-primary-foreground data-selection-end:hover:bg-primary focus-key:data-selection-end:bg-primary data-selection-end:focus-gap-primary focus-key:data-selection-end:focus-border-solid",
);

export function Calendar(props: CalendarProps) {
  const isRange = () => props.mode === "range";
  // en-US on the server and the first client render, so hydration prints the same text.
  const [mounted, setMounted] = createSignal(false);
  onSettled(() => {
    setMounted(true);
  });
  const locale = () => withWeekStart(props.locale ?? (mounted() ? undefined : "en-US"), props.weekStartsOn);
  const count = () => props.numberOfMonths ?? 1;
  const hideOutside = () => props.showOutsideDays === false || count() > 1;

  const anchor = () => {
    const v = props.value !== undefined ? props.value : props.defaultValue;
    return (isRange() ? (v as DateRange | undefined)?.from : (v as Date | null | undefined)) ?? undefined;
  };
  // The first visible month. Kobalte owns paging; this follows it so titles and onMonthChange agree.
  // Derived once from the month or the value, so a pending async value suspends instead of being
  // read at mount; later picks do not move the page.
  const [start, setStart] = createSignal<Date>((prev?: Date) => prev ?? startOfMonth(props.month ?? props.defaultMonth ?? anchor() ?? new Date()));
  const [focused, setFocused] = createSignal<Date>((prev?: Date) => prev ?? startOfDay(props.month ?? props.defaultMonth ?? anchor() ?? new Date()));
  // A month set from outside that is not on screen remounts the grid there (Kobalte has no controlled page).
  const [epoch, setEpoch] = createSignal(0);
  createEffect(
    () => (props.month ? monthIndex(props.month) : undefined),
    (mi) => {
      if (mi === undefined || mi === monthIndex(untrack(start))) return;
      const m = startOfMonth(untrack(() => props.month!));
      setStart(m);
      setFocused(m);
      setEpoch((n) => n + 1);
    },
  );

  let root: HTMLDivElement | undefined;
  const readStart = () =>
    queueMicrotask(() => {
      const first = root?.querySelector<HTMLElement>("table [data-type=day]:not([data-outside-month])")?.dataset.value;
      if (!first) return;
      const [y, mo] = first.split("-").map(Number);
      const m = new Date(y, mo - 1, 1);
      if (monthIndex(m) === monthIndex(start())) return;
      setStart(m);
      props.onMonthChange?.(m);
    });

  const kValue = () => {
    if (props.value === undefined) return undefined;
    if (!isRange()) return (props.value as Date | null) ?? null;
    const r = props.value as DateRange;
    return r.from && r.to ? { start: r.from, end: r.to } : null;
  };
  const kDefault = () => {
    if (props.defaultValue === undefined) return undefined;
    if (!isRange()) return (props.defaultValue as Date | null) ?? null;
    const r = props.defaultValue as DateRange;
    return r.from && r.to ? { start: r.from, end: r.to } : null;
  };
  const onChange = (v: Date | { start: Date; end: Date }) => {
    if (isRange()) {
      const r = v as { start: Date; end: Date };
      (props.onChange as ((r: DateRange) => void) | undefined)?.({ from: r.start, to: r.end });
    } else (props.onChange as ((d: Date | null) => void) | undefined)?.(v as Date);
  };

  // Getters, so a new value updates Kobalte in place instead of handing it a new props object.
  const selection = {
    get selectionMode() {
      return isRange() ? "range" : "single";
    },
    get value() {
      return kValue();
    },
    get defaultValue() {
      return kDefault();
    },
    onChange,
  };

  const fmt = createMemo(() => new Intl.DateTimeFormat(props.locale ?? (mounted() ? undefined : "en-US"), { month: "long", year: "numeric" }));
  const offsets = createMemo(() => Array.from({ length: count() }, (_, i) => i));

  const rest = omit(
    props as CalendarSingleProps,
    "mode", "value", "defaultValue", "onChange", "defaultMonth", "month", "onMonthChange", "numberOfMonths", "min", "max",
    "isDateDisabled", "weekStartsOn", "locale", "showOutsideDays", "labels", "class",
  );

  // Kobalte's Calendar reads the value once, in its body. Mount it once the value is there, so a
  // pending async value suspends instead; the memo stays true after that, so it never remounts.
  const ready = createMemo(() => (kValue(), kDefault(), true));

  return (
    <Show when={ready()}>
      <For each={[epoch()]}>
        {() => (
          <KCalendar
            ref={root}
            data-slot="calendar"
            data-mode={props.mode ?? "single"}
            class={cn("relative flex w-fit gap-4 text-ui", props.class)}
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            {...(selection as any)}
            locale={locale()}
            visibleDuration={{ months: count() }}
            minValue={props.min && startOfDay(props.min)}
            maxValue={props.max && startOfDay(props.max)}
            isDateUnavailable={props.isDateDisabled}
            focusedValue={focused()}
            onFocusChange={(d: Date) => {
              setFocused(d);
              readStart();
            }}
            {...rest}
          >
            <KCalendar.PrevTrigger aria-label={props.labels?.previousMonth ?? "Previous month"} class={cn(navButton, "absolute start-0 top-0 z-10")}>
              <ChevronLeftIcon class="rtl:rotate-180" />
            </KCalendar.PrevTrigger>
            <KCalendar.NextTrigger aria-label={props.labels?.nextMonth ?? "Next month"} class={cn(navButton, "absolute end-0 top-0 z-10")}>
              <ChevronRightIcon class="rtl:rotate-180" />
            </KCalendar.NextTrigger>
            <For each={offsets()}>
              {(i) => (
                <div class="flex flex-col gap-1">
                  <div aria-hidden="true" class="flex h-7 items-center justify-center font-semibold">
                    {fmt().format(addMonths(start(), i))}
                  </div>
                  <KCalendar.Grid offset={{ months: i }} weekDayFormat="narrow" class={cn("border-separate", isRange() ? "border-spacing-y-0.5" : "border-spacing-0.5")}>
                    <KCalendar.GridHeader>
                      <KCalendar.GridHeaderRow>
                        {(day) => <KCalendar.GridHeaderCell class="h-6 w-8 text-ui-xs font-medium text-muted-foreground">{day()}</KCalendar.GridHeaderCell>}
                      </KCalendar.GridHeaderRow>
                    </KCalendar.GridHeader>
                    <KCalendar.GridBody>
                      {(week) => (
                        <KCalendar.GridBodyRow weekIndex={week()}>
                          {(date) => (
                            <Show when={date()} fallback={<td class="size-8 p-0" />}>
                              {(d) => {
                                // With several months (or outside days off) a neighbouring month's day is blank and inert,
                                // so only the grid that owns the date can take focus.
                                const hidden = () => hideOutside() && monthIndex(d()) !== monthIndex(start()) + i;
                                return (
                                <KCalendar.GridBodyCell date={d()} class={cn("size-8 p-0", hidden() && "invisible")}>
                                  <KCalendar.GridBodyCellTrigger disabled={hidden() || undefined} class={cn(dayTrigger, isRange() ? rangeSelected : singleSelected)}>
                                    {d().getDate()}
                                  </KCalendar.GridBodyCellTrigger>
                                </KCalendar.GridBodyCell>
                                );
                              }}
                            </Show>
                          )}
                        </KCalendar.GridBodyRow>
                      )}
                    </KCalendar.GridBody>
                  </KCalendar.Grid>
                </div>
              )}
            </For>
          </KCalendar>
        )}
      </For>
    </Show>
  );
}
