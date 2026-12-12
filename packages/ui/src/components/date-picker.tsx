import { Popover as KPopover } from "@kobalte/core/popover";
import { Show, createEffect, createSignal, onSettled, untrack } from "solid-js";
import {
  useControlSize,
  type ControlSize,
} from "@ashlar-ui/core/control-size";
import { CalendarIcon, ChevronsUpDownIcon } from "../icons";
import { createExitHold } from "../lib/presence";
import { popupMotion } from "../lib/motion";
import { cn } from "../lib/utils";
import { Calendar, isoKey } from "./calendar";
import { useField, useFieldControl } from "./field";
import { selectTriggerVariants } from "./select";

/** The popover surface for pickers that open a panel (DatePicker, DateRangePicker, ColorPicker, TimePicker). */
export const pickerPopoverClass = cn(
  "z-50 w-auto origin-(--kb-popover-content-transform-origin) frame-lg frame-inset-1 bg-popover p-1 text-popover-foreground shadow-surface outline-none",
  popupMotion,
);

/** Moves focus to the calendar's tabbable day each time the popover opens. */
export function useFocusDayOnOpen(open: () => boolean) {
  let content: HTMLElement | undefined;
  createEffect(open, (o) => {
    if (!o) return;
    const id = requestAnimationFrame(() =>
      content
        ?.querySelector<HTMLElement>('[data-slot="calendar"] [tabindex="0"]')
        ?.focus(),
    );
    return () => cancelAnimationFrame(id);
  });
  return (el: HTMLElement) => (content = el);
}

/** en-US on the server and the first client render, so hydration prints the same text. */
export function useStableLocale(locale: () => string | undefined) {
  const [mounted, setMounted] = createSignal(false);
  onSettled(() => {
    setMounted(true);
  });
  return () => locale() ?? (mounted() ? undefined : "en-US");
}

/** ICU versions differ on thin and narrow no-break spaces; print plain ones. */
export const plainSpaces = (s: string) => s.replace(/[  ]/g, " ");

export type DatePickerProps = {
  value?: Date | null;
  defaultValue?: Date | null;
  /** Called with the picked day at local midnight, or null when it is unpicked. */
  onChange?: (date: Date | null) => void;
  /** Days before it can't be picked. */
  min?: Date;
  /** Days after it can't be picked. */
  max?: Date;
  /** Rules out single days, e.g. weekends; they stay visible. */
  isDateDisabled?: (date: Date) => boolean;
  weekStartsOn?: number;
  locale?: string;
  numberOfMonths?: number;
  placeholder?: string;
  /** How the day reads on the trigger. Default `{ dateStyle: "medium" }`. */
  formatOptions?: Intl.DateTimeFormatOptions;
  size?: ControlSize;
  /** Keep the calendar open after a pick. */
  keepOpen?: boolean;
  defaultOpen?: boolean;
  disabled?: boolean;
  invalid?: boolean;
  /** Submits the day as YYYY-MM-DD through a hidden input. */
  name?: string;
  class?: string;
  "aria-label"?: string;
};

/** A trigger that opens a calendar for one day. */
export function DatePicker(props: DatePickerProps) {
  const size = useControlSize(() => props.size);
  const field = useField();
  const control = useFieldControl();
  const locale = useStableLocale(() => props.locale);
  const [open, setOpen] = createSignal(untrack(() => !!props.defaultOpen));
  const [inner, setInner] = createSignal<Date | null>(
    untrack(() => props.defaultValue ?? null),
  );
  const date = () => (props.value !== undefined ? props.value : inner());
  const text = () => {
    const d = date();
    return d
      ? plainSpaces(
          new Intl.DateTimeFormat(
            locale(),
            props.formatOptions ?? { dateStyle: "medium" },
          ).format(d),
        )
      : "";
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
        data-slot="date-picker-trigger"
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
          "min-w-44",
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
          {text() || props.placeholder || "Pick a date"}
        </span>
        <ChevronsUpDownIcon class="text-muted-foreground" />
      </KPopover.Trigger>
      <Show when={props.name}>
        <input
          type="hidden"
          name={props.name}
          value={date() ? isoKey(date()!) : ""}
        />
      </Show>
      <KPopover.Portal>
        <KPopover.Content
          data-slot="date-picker-content"
          class={pickerPopoverClass}
        >
          <div ref={contentRef}>
            <Calendar
              mode="single"
              value={date()}
              onChange={(d) => {
                setInner(d);
                props.onChange?.(d);
                if (d && !props.keepOpen) openChange(false);
              }}
              min={props.min}
              max={props.max}
              isDateDisabled={props.isDateDisabled}
              weekStartsOn={props.weekStartsOn}
              locale={props.locale}
              numberOfMonths={props.numberOfMonths}
            />
          </div>
        </KPopover.Content>
      </KPopover.Portal>
    </KPopover>
  );
}
