import { Popover as KPopover } from "@kobalte/core/popover";
import { For, Show, createSignal, untrack } from "solid-js";
import {
  useControlSize,
  type ControlSize,
} from "@ashlar-ui/core/control-size";
import { CalendarIcon, ChevronsUpDownIcon } from "../icons";
import { createExitHold } from "../lib/presence";
import { cn } from "../lib/utils";
import {
  Calendar,
  addMonths,
  dayNum,
  isoKey,
  sameDay,
  startOfDay,
  type DateRange,
} from "./calendar";
import { pickerPopoverClass } from "../lib/picker";
import {
  plainSpaces,
  useFocusDayOnOpen,
  useStableLocale,
} from "./date-picker";
import { useField, useFieldControl } from "./field";
import { selectTriggerVariants } from "./select";

export type { DateRange };

export type DateRangePreset = {
  label: string;
  /** A function is evaluated on click, so "Last 7 days" counts from today. */
  range: DateRange | (() => DateRange);
};

export type DateRangePickerProps = {
  value?: DateRange;
  defaultValue?: DateRange;
  onChange?: (range: DateRange) => void;
  min?: Date;
  max?: Date;
  isDateDisabled?: (date: Date) => boolean;
  weekStartsOn?: number;
  locale?: string;
  /** Months side by side. Default 2. */
  numberOfMonths?: number;
  /** Quick ranges listed beside the calendar. */
  presets?: DateRangePreset[];
  /** Length unit in the summary, singular and plural; `null` hides the length. Default nights. */
  unit?: [string, string] | null;
  /** Close as soon as both ends are picked. */
  closeOnComplete?: boolean;
  placeholder?: string;
  /** How each end reads. Default `{ month: "short", day: "numeric", year: "numeric" }`. */
  formatOptions?: Intl.DateTimeFormatOptions;
  size?: ControlSize;
  defaultOpen?: boolean;
  disabled?: boolean;
  invalid?: boolean;
  /** Submits `<name>-from` and `<name>-to` as YYYY-MM-DD. */
  name?: string;
  labels?: {
    clear?: string;
    done?: string;
    pickStart?: string;
    pickEnd?: string;
    presets?: string;
  };
  class?: string;
  "aria-label"?: string;
};

function formatRange(
  r: DateRange,
  locale: string | undefined,
  opts: Intl.DateTimeFormatOptions,
) {
  if (!r.from) return "";
  const f = new Intl.DateTimeFormat(locale, opts);
  return plainSpaces(
    r.to ? f.formatRange(r.from, r.to) : `${f.format(r.from)} – …`,
  );
}

/** A trigger that opens a two-month calendar for a start and end day, with optional presets. */
export function DateRangePicker(props: DateRangePickerProps) {
  const size = useControlSize(() => props.size);
  const field = useField();
  const control = useFieldControl();
  const locale = useStableLocale(() => props.locale);
  const months = () => props.numberOfMonths ?? 2;
  const [open, setOpen] = createSignal(untrack(() => !!props.defaultOpen));
  const [inner, setInner] = createSignal<DateRange>(
    untrack(() => props.defaultValue ?? {}),
  );
  const range = () => props.value ?? inner();
  const [month, setMonth] = createSignal(
    untrack(() => range().from ?? new Date()),
  );
  const set = (r: DateRange) => {
    setInner(r);
    props.onChange?.(r);
    if (r.from && r.to && props.closeOnComplete) openChange(false);
  };
  const text = () =>
    formatRange(
      range(),
      locale(),
      props.formatOptions ?? {
        month: "short",
        day: "numeric",
        year: "numeric",
      },
    );
  const summary = () => {
    const r = range();
    if (!r.from) return props.labels?.pickStart ?? "Select a start date";
    if (!r.to) return props.labels?.pickEnd ?? "Select an end date";
    let s = formatRange(r, locale(), { month: "short", day: "numeric" });
    if (props.unit !== null) {
      const n = dayNum(r.to) - dayNum(r.from);
      const [one, many] = props.unit ?? ["night", "nights"];
      s += ` · ${n} ${n === 1 ? one : many}`;
    }
    return s;
  };
  const resolve = (p: DateRangePreset) => {
    const r = typeof p.range === "function" ? p.range() : p.range;
    return { from: r.from && startOfDay(r.from), to: r.to && startOfDay(r.to) };
  };
  const invalid = () => props.invalid || field?.invalid();
  const contentRef = useFocusDayOnOpen(open);

  let trigger: HTMLButtonElement | undefined;
  // The popover is non-modal, so Kobalte doesn't restore focus; a closing panel would drop it on the page.
  const exiting = createExitHold(open);
  const openChange = (next: boolean) => {
    const inside = !next && !!document.activeElement?.closest('[data-slot$="-content"]');
    setOpen(next);
    if (inside) requestAnimationFrame(() => trigger?.focus({ preventScroll: true }));
  };
  return (
    <KPopover
      open={open()}
      onOpenChange={openChange}
      forceMount={exiting()}
      gutter={6}
      placement="bottom-start"
    >
      <KPopover.Trigger
        ref={trigger}
        data-slot="date-range-picker-trigger"
        data-size={size()}
        data-invalid={invalid() ? "" : undefined}
        id={control.id}
        aria-describedby={control["aria-describedby"]}
        aria-invalid={control["aria-invalid"]}
        aria-label={
          props["aria-label"]
            ? `${props["aria-label"]}${text() ? `, ${text()}` : ""}`
            : undefined
        }
        disabled={props.disabled || field?.disabled()}
        class={cn(
          selectTriggerVariants({ size: size() }),
          "min-w-56",
          props.class,
        )}
      >
        <CalendarIcon class="text-muted-foreground" />
        <span
          class={cn(
            "flex-1 truncate text-start tabular-nums",
            !text() && "text-muted-foreground",
          )}
        >
          {text() || props.placeholder || "Pick dates"}
        </span>
        <ChevronsUpDownIcon class="text-muted-foreground" />
      </KPopover.Trigger>
      <Show when={props.name}>
        <input
          type="hidden"
          name={`${props.name}-from`}
          value={range().from ? isoKey(range().from!) : ""}
        />
        <input
          type="hidden"
          name={`${props.name}-to`}
          value={range().to ? isoKey(range().to!) : ""}
        />
      </Show>
      <KPopover.Portal>
        <KPopover.Content
          data-slot="date-range-picker-content"
          class={cn(pickerPopoverClass, "max-w-[calc(100vw-1rem)] p-2")}
        >
          <div ref={contentRef} class="flex gap-2 max-sm:flex-col">
            <Show when={props.presets?.length}>
              <div
                role="group"
                aria-label={props.labels?.presets ?? "Presets"}
                class="flex flex-col gap-0.5 border-border pe-2 max-sm:flex-row max-sm:flex-wrap sm:border-e"
              >
                <For each={props.presets}>
                  {(p) => {
                    const active = () => {
                      const r = resolve(p);
                      return (
                        sameDay(r.from, range().from) &&
                        sameDay(r.to, range().to)
                      );
                    };
                    return (
                      <button
                        type="button"
                        data-slot="date-range-picker-preset"
                        aria-pressed={active() ? "true" : "false"}
                        class="inline-flex h-8 cursor-pointer items-center rounded-lg px-3 text-start text-ui-sm font-medium whitespace-nowrap text-muted-foreground outline-none transition-[background-color,color,box-shadow] duration-instant hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring aria-pressed:bg-card aria-pressed:text-foreground aria-pressed:shadow-raised"
                        onClick={() => {
                          const r = resolve(p);
                          set(r);
                          const show =
                            r.to && months() > 1
                              ? addMonths(r.to, -(months() - 1))
                              : r.from;
                          if (show) setMonth(show);
                        }}
                      >
                        {p.label}
                      </button>
                    );
                  }}
                </For>
              </div>
            </Show>
            <div class="flex flex-col">
              <Calendar
                mode="range"
                value={range()}
                onChange={set}
                month={month()}
                onMonthChange={setMonth}
                numberOfMonths={months()}
                min={props.min}
                max={props.max}
                isDateDisabled={props.isDateDisabled}
                weekStartsOn={props.weekStartsOn}
                locale={props.locale}
              />
              <div class="mt-2 flex items-center justify-between gap-3 border-t border-border px-1 pt-2">
                <p
                  aria-live="polite"
                  data-slot="date-range-picker-summary"
                  class={cn(
                    "text-ui text-muted-foreground tabular-nums",
                    range().to && "text-foreground",
                  )}
                >
                  {summary()}
                </p>
                <div class="flex gap-1">
                  <button
                    type="button"
                    disabled={!range().from}
                    onClick={() => set({})}
                    class="inline-flex h-8 cursor-pointer items-center rounded-lg px-3 text-ui-sm font-medium text-muted-foreground outline-none transition-colors duration-instant hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50"
                  >
                    {props.labels?.clear ?? "Clear"}
                  </button>
                  <KPopover.CloseButton class="inline-flex h-8 cursor-pointer items-center rounded-lg bg-primary px-3 text-ui-sm font-medium text-primary-foreground outline-none transition-colors duration-instant hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring">
                    {props.labels?.done ?? "Done"}
                  </KPopover.CloseButton>
                </div>
              </div>
            </div>
          </div>
        </KPopover.Content>
      </KPopover.Portal>
    </KPopover>
  );
}
